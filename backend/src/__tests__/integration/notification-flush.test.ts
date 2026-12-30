import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { Group, Notification, User } from "../../models";
import DomainEvent from "../../models/DomainEvent";
import { enqueueEvent, flushEvents, groupEvent } from "../../services/events.service";

jest.setTimeout(180000);
let mongo: MongoMemoryServer;
let userId: mongoose.Types.ObjectId;
let groupId: mongoose.Types.ObjectId;
const success = () =>
  ({ ok: true, json: async () => ({ data: [{ status: "ok" }] }) }) as Response;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 120000 } });
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});
beforeEach(async () => {
  jest.restoreAllMocks();
  await Promise.all([
    Group.deleteMany({}),
    User.deleteMany({}),
    Notification.deleteMany({}),
    DomainEvent.deleteMany({}),
  ]);
  const user = await User.create({
    fullName: "Membre notifié",
    email: "flush@example.test",
    phone: "+22370000999",
    password: "hash",
    deviceTokens: ["ExpoPushToken[flush-test]"],
    isActive: true,
  });
  userId = user._id as mongoose.Types.ObjectId;
  const group = await Group.create({
    name: "Groupe flush",
    type: "association",
    createdBy: userId,
    members: [{ userId, role: "admin", status: "active" }],
  });
  groupId = group._id as mongoose.Types.ObjectId;
});

it("relance la livraison si un événement arrive pendant un flush en cours", async () => {
  let releaseFirst: (() => void) | undefined;
  let markStarted: (() => void) | undefined;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  let calls = 0;
  jest.spyOn(globalThis, "fetch").mockImplementation(() => {
    calls += 1;
    if (calls === 1) {
      markStarted?.();
      return new Promise<Response>((resolve) => {
        releaseFirst = () => resolve(success());
      });
    }
    return Promise.resolve(success());
  });

  await enqueueEvent("flush-first", groupId, "proposal_created", "Premier", "Message 1");
  const activeFlush = flushEvents();
  await started;
  await enqueueEvent("flush-second", groupId, "proposal_created", "Second", "Message 2");
  await flushEvents();
  releaseFirst?.();
  await activeFlush;

  expect(calls).toBe(2);
  expect((await DomainEvent.findOne({ key: "flush-second" }))?.get("deliveredAt")).toBeInstanceOf(Date);
  expect(await Notification.countDocuments({ eventKey: { $regex: /^flush-second:/ } })).toBe(1);
});

it("livre immédiatement un événement de groupe après commit", async () => {
  jest.spyOn(globalThis, "fetch").mockResolvedValue(success());
  const group = await Group.findById(groupId);
  await groupEvent(group!, "role:member", "role_changed", "Rôle modifié", "Un rôle a changé");
  const domainKey = `group:${group!.id}:${group!.get("__v") || 0}:role:member`;
  const eventKey = `${domainKey}:${userId}`;
  let delivered = false;
  for (let attempt = 0; attempt < 100 && !delivered; attempt += 1) {
    const [notificationCount, event] = await Promise.all([
      Notification.countDocuments({ eventKey }),
      DomainEvent.findOne({ key: domainKey }).lean(),
    ]);
    delivered = notificationCount === 1 && Boolean(event?.deliveredAt);
    if (!delivered) await delay(20);
  }
  expect(delivered).toBe(true);
  expect((await DomainEvent.findOne({ key: domainKey }))?.get("deliveredAt")).toBeInstanceOf(Date);
});
