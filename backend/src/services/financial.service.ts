import { enqueueEvent, flushEvents } from "./events.service";
import mongoose, { ClientSession, FilterQuery } from "mongoose";
import { Group, Transaction, Proposal } from "../models";
import { activeMember } from "../utils/membership";
import { ITransaction } from "../models/Transaction";
export class BusinessError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "BUSINESS_RULE",
  ) {
    super(message);
  }
}
export async function atomic<T>(
  work: (session: ClientSession) => Promise<T>,
): Promise<T> {
  const hello = await mongoose.connection.db?.admin().command({ hello: 1 });
  if (!hello?.setName && hello?.msg !== "isdbgrid")
    throw new BusinessError(
      503,
      "Les opérations financières sont temporairement indisponibles. Contactez le support.",
      "FINANCIAL_STORAGE_UNAVAILABLE",
    );
  const session = await mongoose.startSession();
  try {
    return (await session.withTransaction(() => work(session), {
      readConcern: { level: "snapshot" },
      writeConcern: { w: "majority" },
    })) as T;
  } finally {
    await session.endSession();
  }
}
/** XOF, XAF and GNF have no subunit: a decimal amount cannot be accounted for. */
export const ZERO_DECIMAL_CURRENCIES = ["XOF", "XAF", "GNF"];
export const currencyFactor = (currency: string) =>
  ZERO_DECIMAL_CURRENCIES.includes(currency) ? 1 : 100;

export function assertAmountPrecision(
  currency: string,
  amount: unknown,
): number {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0)
    throw new BusinessError(400, "Montant strictement positif requis");
  const factor = currencyFactor(currency);
  const minor = Math.round(value * factor);
  if (!Number.isSafeInteger(minor) || Math.abs(value * factor - minor) > 1e-6)
    throw new BusinessError(
      400,
      factor === 1
        ? "Montant entier requis pour cette devise"
        : "Montant limité à deux décimales",
      "INVALID_AMOUNT_PRECISION",
    );
  return value;
}

/** A provider reference (Wave, Mobile Money…) identifies one real payment. */
export function normalizePaymentReference(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const value = raw.trim().slice(0, 120).toUpperCase().slice(0, 120);
  return value || undefined;
}

export function duplicateReferenceError(): BusinessError {
  return new BusinessError(
    409,
    "Cette référence de paiement a déjà été comptabilisée",
    "DUPLICATE_PAYMENT_REFERENCE",
  );
}

/** Check both new canonical references and all previously recorded spellings. */
export async function assertPaymentReferenceAvailable(
  groupId: string | mongoose.Types.ObjectId,
  reference: string,
  statuses: ("pending" | "completed")[],
  session?: ClientSession,
  excludeId?: mongoose.Types.ObjectId,
): Promise<void> {
  const filter: FilterQuery<ITransaction> = {
    groupId,
    type: "contribution",
    status: { $in: statuses },
    $or: [
      { paymentReferenceCanonical: reference },
      { paymentReferenceCanonical: { $exists: false }, "paymentMethod.reference": { $type: "string" } },
    ],
  };
  if (excludeId) filter._id = { $ne: excludeId };
  const query = Transaction.find(filter).select("paymentReferenceCanonical paymentMethod.reference").lean();
  if (session) query.session(session);
  const candidates = await query.exec();
  if (candidates.some(candidate =>
    candidate.paymentReferenceCanonical === reference ||
    normalizePaymentReference(candidate.paymentMethod?.reference) === reference
  )) throw duplicateReferenceError();
}

export function requireElectronicReference(mode: string | undefined, reference: string | undefined): void {
  if (mode && mode !== "cash" && !reference) {
    throw new BusinessError(400, "La référence du paiement électronique est obligatoire", "PAYMENT_REFERENCE_REQUIRED");
  }
}

/** The unique reference index is the last line of defence against a race. */
export function rethrowFinancialConflict(error: unknown): never {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  )
    throw duplicateReferenceError();
  throw error;
}

/** Financial confirmations must not wait for the next background tick. */
export function notifyFinancialCommit(): void {
  setImmediate(() => {
    void flushEvents().catch(() => undefined);
  });
}

function checkedSum(current: number, delta: number, factor: number): number {
  const currentMinor = Math.round(current * factor);
  const deltaMinor = Math.round(delta * factor);
  const next = currentMinor + deltaMinor;
  if (
    !Number.isSafeInteger(currentMinor) ||
    !Number.isSafeInteger(deltaMinor) ||
    !Number.isSafeInteger(next) ||
    Math.abs(current * factor - currentMinor) > 1e-6
  )
    throw new BusinessError(409, "Montant hors des limites comptables");
  return next / factor;
}
export async function account(
  tx: ITransaction,
  actor: string,
  session: ClientSession,
) {
  const group = await Group.findById(tx.groupId).session(session);
  if (!group) throw new BusinessError(404, "Groupe introuvable");
  const member = activeMember(group, actor);
  if (!member || !["admin", "treasurer"].includes(member.role))
    throw new BusinessError(403, "Validation réservée aux responsables actifs");
  if (tx.currency !== group.currency)
    throw new BusinessError(409, "La devise diffère de celle du groupe");
  if (tx.status === "completed") return tx;
  if (tx.status !== "pending")
    throw new BusinessError(409, "Opération non validable");
  const factor = currencyFactor(tx.currency);
  assertAmountPrecision(tx.currency, tx.amount);
  // Refund is an outgoing reimbursement; adjustments cannot silently mint funds.
  if (tx.type === "adjustment")
    throw new BusinessError(
      400,
      "Utilisez une cotisation ou un remboursement documenté",
    );
  const incoming = tx.type === "contribution";
  const reference = normalizePaymentReference(tx.paymentMethod?.reference);
  if (incoming) {
    requireElectronicReference(tx.paymentMethod?.type, reference);
    if (reference && tx.paymentMethod) {
      await assertPaymentReferenceAvailable(
        tx.groupId, reference, ["completed"], session, tx._id as mongoose.Types.ObjectId,
      );
      tx.paymentMethod.reference = reference;
      tx.paymentReferenceCanonical = reference;
    }
  }
  if (!incoming && group.balance < tx.amount)
    throw new BusinessError(409, "Solde insuffisant", "INSUFFICIENT_BALANCE");
  group.balance = checkedSum(
    group.balance,
    incoming ? tx.amount : -tx.amount,
    factor,
  );
  if (incoming) {
    group.stats.totalContributions = checkedSum(
      group.stats.totalContributions,
      tx.amount,
      factor,
    );
    const contributor = group.members.find(
      (m) => String(m.userId) === String(tx.initiatedBy),
    );
    if (contributor) {
      contributor.totalContributed = checkedSum(
        contributor.totalContributed,
        tx.amount,
        factor,
      );
      contributor.lastContributionAt = new Date();
    }
  } else
    group.stats.totalExpenses = checkedSum(
      group.stats.totalExpenses,
      tx.amount,
      factor,
    );
  tx.status = "completed";
  tx.processedAt = new Date();
  tx.validatedAt = tx.processedAt;
  tx.validatedBy = new mongoose.Types.ObjectId(actor);
  tx.auditTrail.push({
    action: "validated",
    actor: tx.validatedBy,
    at: tx.processedAt,
  });
  await group.save({ session });
  await tx.save({ session });
  await enqueueEvent(
    `transaction:${tx.id}:completed`,
    group._id,
    incoming ? "contribution_received" : "expense_executed",
    incoming ? "Cotisation validée" : "Dépense exécutée",
    `${tx.amount} ${group.currency} — ${group.name}`,
    {
      transactionId: tx._id,
      amount: tx.amount,
      proposalId: tx.metadata?.proposalId,
    },
    session,
  );
  return tx;
}
export async function validateFinancialTransaction(
  id: string,
  actor: string,
  notes?: string,
) {
  try {
    const tx = await atomic(async (session) => {
      const found = await Transaction.findById(id).session(session);
      if (!found) throw new BusinessError(404, "Opération introuvable");
      if (notes && found.status === "pending")
        found.metadata = { ...found.metadata, notes };
      return account(found, actor, session);
    });
    notifyFinancialCommit();
    return tx;
  } catch (error) {
    rethrowFinancialConflict(error);
  }
}
export async function executeFinancialProposal(id: string, actor: string) {
  try {
    return await executeProposalAtomically(id, actor);
  } catch (error) {
    rethrowFinancialConflict(error);
  }
}

async function executeProposalAtomically(id: string, actor: string) {
  const proposal = await atomic(async (session) => {
    const proposal = await Proposal.findById(id).session(session);
    if (!proposal) throw new BusinessError(404, "Proposition introuvable");
    const group = await Group.findById(proposal.groupId).session(session);
    const member = activeMember(group, actor);
    if (!member || !["admin", "treasurer"].includes(member.role))
      throw new BusinessError(403, "Responsable actif requis");
    if (proposal.status === "executed" && proposal.transactionId)
      return proposal;
    if (proposal.status !== "approved")
      throw new BusinessError(409, "Proposition non approuvée");
    const tx = new Transaction({
      groupId: proposal.groupId,
      type: "expense",
      amount: proposal.amount,
      currency: proposal.currency,
      description: proposal.title,
      recipient: proposal.recipient,
      initiatedBy: actor,
      metadata: { proposalId: proposal._id },
      status: "pending",
    });
    await account(tx, actor, session);
    proposal.status = "executed";
    proposal.executedAt = new Date();
    proposal.transactionId = tx._id as mongoose.Types.ObjectId;
    await proposal.save({ session });
    return proposal;
  });
  notifyFinancialCommit();
  return proposal;
}
