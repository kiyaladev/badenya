import request from "supertest";
import { Group, Transaction, User, Proposal, Notification } from "../../models";
import DomainEvent from "../../models/DomainEvent";
import { financialFixture } from "../helpers/financial-fixture";

const fixture = financialFixture();

const create = (body: Record<string, unknown>) =>
  request(fixture.app)
    .post(`/api/v1/groups/${fixture.groupId}/transactions`)
    .set(fixture.auth())
    .send(body);

const wave = (reference: string) => ({
  type: "contribution",
  amount: 500,
  paymentMethod: "mobile_money",
  paymentDetails: { provider: "wave", reference },
});

async function addMembers(count: number) {
  const users = await User.create(
    Array.from({ length: count }, (_, index) => ({
      fullName: `Membre ${index + 1}`,
      email: `membre${index + 1}@example.test`,
      phone: `+2237000010${index}`,
      password: "hash",
    })),
  );
  await Group.updateOne(
    { _id: fixture.groupId },
    {
      $push: {
        members: {
          $each: users.map((user) => ({
            userId: user._id,
            role: "member",
            status: "active",
            joinedAt: new Date(),
            totalContributed: 0,
          })),
        },
      },
    },
  );
  const group = await Group.findById(fixture.groupId);
  return {
    users,
    ids: group!.members.map((member) => String(member.userId)),
  };
}

it("refuse une référence de paiement déjà utilisée dans le groupe", async () => {
  const first = await create(wave(" wave-123 ")).expect(201);
  expect(first.body.data.transaction.paymentMethod.reference).toBe("WAVE-123");
  expect(first.body.data.transaction.paymentReferenceCanonical).toBe("WAVE-123");
  const duplicate = await create(wave("WAVE-123"));
  expect(duplicate.status).toBe(409);
  expect(duplicate.body.code).toBe("DUPLICATE_PAYMENT_REFERENCE");
  expect(await Transaction.countDocuments()).toBe(1);
});

it("ne comptabilise qu’une fois une référence validée en concurrence", async () => {
  const [first, second] = await Transaction.create([
    {
      groupId: fixture.groupId,
      initiatedBy: fixture.actor,
      type: "contribution",
      amount: 500,
      paymentMethod: { type: "mobile_money", provider: "wave", reference: "WAVE-9" },
    },
    {
      groupId: fixture.groupId,
      initiatedBy: fixture.actor,
      type: "contribution",
      amount: 500,
      paymentMethod: { type: "mobile_money", provider: "wave", reference: "wave-9" },
    },
  ]);
  const results = await Promise.all([first, second].map(tx =>
    request(fixture.app)
      .put(`/api/v1/transactions/${tx.id}/verify`)
      .set(fixture.auth())
      .send({})
  ));
  expect(results.map(result => result.status).sort()).toEqual([200, 409]);
  expect(results.find(result => result.status === 409)?.body.code).toBe("DUPLICATE_PAYMENT_REFERENCE");
  expect((await Group.findById(fixture.groupId))?.balance).toBe(1500);
  expect(await Transaction.countDocuments({ status: "completed", paymentReferenceCanonical: "WAVE-9" })).toBe(1);
  expect(await Transaction.countDocuments({ status: "pending" })).toBe(1);
});

it("préserve les doublons historiques et refuse leur référence normalisée lors de toute nouvelle écriture", async () => {
  await Transaction.init();
  const common = {
    groupId: fixture.groupId,
    initiatedBy: fixture.actor,
    type: "contribution",
    amount: 500,
    status: "completed",
  };
  const existing = await Transaction.create([
    { ...common, paymentMethod: { type: "mobile_money", reference: " legacy-10 " } },
    { ...common, paymentMethod: { type: "mobile_money", reference: "LEGACY-10" } },
  ]);
  const before = await Promise.all(existing.map(tx => Transaction.findById(tx.id).lean()));
  await create(wave("legacy-10")).expect(409);
  const oldPending = await Transaction.create({
    ...common,
    status: "pending",
    paymentMethod: { type: "mobile_money", reference: "Legacy-10" },
  });
  const result = await request(fixture.app).put(`/api/v1/transactions/${oldPending.id}/verify`).set(fixture.auth()).send({});
  expect(result.status).toBe(409);
  expect(result.body.code).toBe("DUPLICATE_PAYMENT_REFERENCE");
  expect(await Promise.all(existing.map(tx => Transaction.findById(tx.id).lean()))).toEqual(before);
  expect((await Group.findById(fixture.groupId))?.balance).toBe(1000);
  const indexed = { ...common, paymentMethod: { type: "mobile_money", reference: "INDEX-1" }, paymentReferenceCanonical: "INDEX-1" };
  await Transaction.create(indexed);
  await expect(Transaction.create(indexed)).rejects.toMatchObject({ code: 11000 });
});

it("la reprise idempotente d’une cotisation avec référence renvoie la même opération", async () => {
  const requestWithKey = () => create(wave("retry-1")).set("Idempotency-Key", "fixture-retry");
  const original = await requestWithKey().expect(201);
  const replay = await requestWithKey().expect(200);
  expect(replay.body.data.transaction._id).toBe(original.body.data.transaction._id);
  expect(await Transaction.countDocuments()).toBe(1);
});

it.each(["mobile_money", "bank_transfer", "card"])("refuse une cotisation électronique sans référence (%s)", async mode => {
  const result = await create({ type: "contribution", amount: 500, paymentMethod: mode }).set("Idempotency-Key", "fixture-key");
  expect(result.status).toBe(400);
  expect(result.body.code).toBe("PAYMENT_REFERENCE_REQUIRED");
  expect(await Transaction.countDocuments()).toBe(0);
});

it("exige un identifiant de réessai pour une cotisation en espèces sans référence", async () => {
  const body = { type: "contribution", amount: 500, paymentMethod: "cash" };
  const refused = await create(body);
  expect(refused.status).toBe(400);
  expect(refused.body.code).toBe("IDEMPOTENCY_KEY_REQUIRED");
  const requestWithKey = () => create(body).set("Idempotency-Key", "cash-retry");
  const first = await requestWithKey().expect(201);
  const replay = await requestWithKey().expect(200);
  expect(replay.body.data.transaction._id).toBe(first.body.data.transaction._id);
});

it("refuse la validation d’un ancien paiement électronique sans référence", async () => {
  const tx = await Transaction.create({
    groupId: fixture.groupId,
    initiatedBy: fixture.actor,
    type: "contribution",
    amount: 500,
    paymentMethod: { type: "mobile_money" },
  });
  const result = await request(fixture.app).put(`/api/v1/transactions/${tx.id}/verify`).set(fixture.auth()).send({});
  expect(result.status).toBe(400);
  expect(result.body.code).toBe("PAYMENT_REFERENCE_REQUIRED");
  expect((await Group.findById(fixture.groupId))?.balance).toBe(1000);
  expect((await Transaction.findById(tx.id))?.status).toBe("pending");
});

it("refuse un montant décimal en XOF", async () => {
  const refused = await create({ type: "contribution", amount: 100.5 });
  expect(refused.status).toBe(400);
  expect(refused.body.code).toBe("INVALID_AMOUNT_PRECISION");
  expect(await Transaction.countDocuments()).toBe(0);
  const settings = await request(fixture.app)
    .put(`/api/v1/groups/${fixture.groupId}`)
    .set(fixture.auth())
    .send({ contributionSettings: { amount: 100.5 } });
  expect(settings.status).toBe(400);
  expect(
    (await Group.findById(fixture.groupId))?.contributionSettings.amount,
  ).toBeUndefined();
});

it("réordonne les bénéficiaires sans inverser les dates des tours", async () => {
  const { ids } = await addMembers(2);
  const rounds = [
    { beneficiaryId: ids[0], beneficiaryName: "A", payoutDate: "2027-01-01T00:00:00.000Z", potAmount: 3000 },
    { beneficiaryId: ids[1], beneficiaryName: "B", payoutDate: "2027-02-01T00:00:00.000Z", potAmount: 3000 },
    { beneficiaryId: ids[2], beneficiaryName: "C", payoutDate: "2027-03-01T00:00:00.000Z", potAmount: 3000 },
  ];
  const body = { frequency: "monthly", contributionAmount: 1000, potAmount: 3000 };
  const created = await request(fixture.app)
    .put(`/api/v1/groups/${fixture.groupId}/tontine`)
    .set(fixture.auth())
    .send({ ...body, rounds })
    .expect(200);
  const revision = created.body.data.schedule.revision;
  // Le client échange des tours complets : la date suit le bénéficiaire.
  const updated = await request(fixture.app)
    .put(`/api/v1/groups/${fixture.groupId}/tontine`)
    .set(fixture.auth())
    .send({ ...body, revision, rounds: [rounds[0], rounds[2], rounds[1]] })
    .expect(200);
  const result = updated.body.data.schedule.rounds;
  expect(result.map((round: { beneficiaryId: string }) => round.beneficiaryId)).toEqual([
    ids[0],
    ids[2],
    ids[1],
  ]);
  expect(result.map((round: { payoutDate: string }) => round.payoutDate)).toEqual([
    "2027-01-01T00:00:00.000Z",
    "2027-02-01T00:00:00.000Z",
    "2027-03-01T00:00:00.000Z",
  ]);
});

it("refuse un montant décimal en XOF pour une proposition", async () => {
  const result = await request(fixture.app)
    .post(`/api/v1/groups/${fixture.groupId}/proposals`)
    .set(fixture.auth())
    .send({
      title: "Achat décimal",
      description: "Montant non comptabilisable",
      category: "other",
      amount: 100.5,
    });
  expect(result.status).toBe(400);
  expect(result.body.code).toBe("INVALID_AMOUNT_PRECISION");
  expect(await Proposal.countDocuments()).toBe(0);
});

it("livre immédiatement la notification d’une proposition créée", async () => {
  const created = await request(fixture.app)
    .post(`/api/v1/groups/${fixture.groupId}/proposals`)
    .set(fixture.auth())
    .send({
      title: "Achat valide",
      description: "Montant entier",
      category: "other",
      amount: 100,
    })
    .expect(201);
  const eventKey = `proposal:${created.body.data.proposal._id}:created`;
  let delivered = false;
  for (let attempt = 0; attempt < 100 && !delivered; attempt += 1) {
    const event = await DomainEvent.findOne({ key: eventKey }).lean();
    delivered = Boolean(event?.deliveredAt);
    if (!delivered) await new Promise((resolve) => setTimeout(resolve, 20));
  }
  expect(delivered).toBe(true);
  expect(
    await Notification.countDocuments({ eventKey: `${eventKey}:${fixture.actor}` }),
  ).toBe(1);
});

it("retourne le solde du groupe après validation d’une cotisation", async () => {
  const created = await create({ type: "contribution", amount: 500, paymentMethod: "cash" })
    .set("Idempotency-Key", "balance-response")
    .expect(201);
  const verified = await request(fixture.app)
    .put(`/api/v1/transactions/${created.body.data.transaction._id}/verify`)
    .set(fixture.auth())
    .send({})
    .expect(200);
  expect(verified.body.data.transaction.status).toBe("completed");
  expect(verified.body.data.group).toMatchObject({ balance: 1500, currency: "XOF" });
  expect((await Group.findById(fixture.groupId))?.balance).toBe(1500);
});

it("retourne le solde engagé après un décaissement", async () => {
  const { ids } = await addMembers(1);
  const created = await request(fixture.app)
    .put(`/api/v1/groups/${fixture.groupId}/tontine`)
    .set(fixture.auth())
    .send({
      frequency: "monthly",
      contributionAmount: 200,
      potAmount: 400,
      rounds: [
        {
          beneficiaryId: ids[0],
          beneficiaryName: "A",
          payoutDate: "2027-01-01T00:00:00.000Z",
          potAmount: 400,
        },
      ],
    })
    .expect(200);
  const roundId = created.body.data.schedule.rounds[0].roundId;
  const paid = await request(fixture.app)
    .post(`/api/v1/groups/${fixture.groupId}/tontine/payout`)
    .set(fixture.auth())
    .send({ roundId })
    .expect(200);
  expect(paid.body.data.group.balance).toBe(600);
  expect(paid.body.data.schedule.rounds[0].status).toBe("completed");
  expect((await Group.findById(fixture.groupId))?.balance).toBe(600);
});

it("ne compte pas un membre retiré parmi les membres actifs", async () => {
  const { users } = await addMembers(1);
  const before = await request(fixture.app)
    .get(`/api/v1/groups/${fixture.groupId}`)
    .set(fixture.auth())
    .expect(200);
  expect(before.body.data.group.memberCount).toBe(2);
  await request(fixture.app)
    .delete(`/api/v1/groups/${fixture.groupId}/members/${users[0].id}`)
    .set(fixture.auth())
    .expect(200);
  const after = await request(fixture.app)
    .get(`/api/v1/groups/${fixture.groupId}`)
    .set(fixture.auth())
    .expect(200);
  expect(after.body.data.group.memberCount).toBe(1);
  expect(
    after.body.data.group.members.map((member: { status: string }) => member.status),
  ).toEqual(["active", "left"]);
});
