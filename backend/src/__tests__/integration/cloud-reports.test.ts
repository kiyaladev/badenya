import { Group } from "../../models";
import request from "supertest";
import { financialFixture } from "../helpers/financial-fixture";

const f = financialFixture();

it("persists the selected first due date separately from the monthly day", async () => {
  const contributionSettings = {
    frequency: "monthly",
    firstDueAt: "2027-01-08T00:00:00.000Z",
    dueDay: 15,
    amount: 2500,
  };
  const path = "/api/v1/groups";
  await request(f.app)
    .put(`${path}/${f.groupId}`)
    .set(f.auth())
    .send({ contributionSettings })
    .expect(200);
  const groups = await request(f.app).get(path).set(f.auth()).expect(200);
  expect(groups.body.data.groups[0].contributionSettings).toMatchObject({
    ...contributionSettings,
    nextDueAt: "2027-01-15T00:00:00.000Z",
  });
});

it.each([
  ["pdf", "application/pdf", "%PDF-"],
  [
    "excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "PK",
  ],
])(
  "downloads a valid %s for a custom period",
  async (format, mime, signature) => {
    await Group.updateOne(
      { _id: f.groupId },
      { name: "Épargne d’avril – Bamako" },
    );
    const result = await request(f.app)
      .get(`/api/v1/groups/${f.groupId}/reports/${format}`)
      .query({
        startDate: "2026-03-01T00:00:00.000Z",
        endDate: "2026-03-31T23:59:59.999Z",
      })
      .set(f.auth())
      .buffer(true)
      .parse((response, done) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => done(null, Buffer.concat(chunks)));
      })
      .expect(200);
    expect(result.headers["content-disposition"]).toContain(
      "Epargne_d_avril_Bamako",
    );
    expect(result.headers["content-type"]).toContain(mime);
    expect(result.body.toString("ascii", 0, signature.length)).toEqual(
      signature,
    );
  },
);

it("discovers public groups with literal, accent-insensitive names", async () => {
  await request(f.app)
    .put(`/api/v1/groups/${f.groupId}`)
    .set(f.auth())
    .send({ name: "Épargne (été)", settings: { isPrivate: false } })
    .expect(200);
  const discover = (search: string) =>
    request(f.app)
      .get("/api/v1/groups/discover")
      .query({ search })
      .set(f.auth())
      .expect(200);
  expect((await discover("epargne (ete)")).body.data.groups).toHaveLength(1);
  expect((await discover(".*")).body.data.groups).toHaveLength(0);
});
