// Jest sets NODE_ENV=test, so the models use the in-memory SQLite config
import jwt from "jsonwebtoken";
import request from "supertest";
import { createApp, type PushClient } from "../app";
import { models } from "../models";

const fakeExpo: PushClient = {
  chunkPushNotifications: (messages) => [messages],
  sendPushNotificationsAsync: async (chunk) =>
    chunk.map((_, i) => ({ status: "ok" as const, id: `ticket-${i}` })),
};
const app = createApp({ models, jwtSecret: "test-secret", expo: fakeExpo });

beforeEach(async () => {
  await models.sequelize.sync({ force: true });
  await models.User.create({ name: "leo", password: "secret123" });
});

afterAll(() => models.sequelize.close());

function login(name = "leo", password = "secret123") {
  return request(app).post("/login").send({ name, password });
}

async function authHeader() {
  const res = await login();
  return { Authorization: `Bearer ${res.body.token}` };
}

describe("passwords", () => {
  it("stores passwords as bcrypt hashes", async () => {
    const user = await models.User.findOne({ where: { name: "leo" } });
    expect(user?.password).not.toBe("secret123");
    expect(user?.password).toMatch(/^\$2/);
  });

  it("upgrades a legacy plain-text password on first login", async () => {
    // Simulate an account created before hashing existed
    await models.sequelize.query(
      "INSERT INTO Users (name, password, createdAt, updatedAt) VALUES ('old', 'legacy', datetime('now'), datetime('now'))"
    );
    const res = await login("old", "legacy");
    const user = await models.User.findOne({ where: { name: "old" } });

    expect(res.status).toBe(200);
    expect(user?.password).toMatch(/^\$2/);
  });
});

describe("POST /login", () => {
  it("returns a token and never the password", async () => {
    const res = await login();

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual(expect.objectContaining({ name: "leo" }));
    expect(res.body.user.password).toBeUndefined();
  });

  it("rejects wrong credentials with 401", async () => {
    expect((await login("leo", "wrong")).status).toBe(401);
    expect((await login("nobody", "secret123")).status).toBe(401);
  });
});

describe("authenticated routes", () => {
  it.each(["/create", "/searchProduct", "/update", "/verifyPass", "/notifications"])(
    "%s requires a token",
    async (route) => {
      const res = await request(app).post(route).send({});
      expect(res.status).toBe(401);
    }
  );

  it("rejects a validly signed token without a user id and name", async () => {
    for (const payload of ["leo", { name: "leo" }, { id: "1", name: "leo" }]) {
      const token = jwt.sign(payload, "test-secret");
      const res = await request(app)
        .post("/searchProduct")
        .set({ Authorization: `Bearer ${token}` })
        .send({ code: "ABC123" });
      expect(res.status).toBe(401);
    }
  });

  it("creates, finds and updates a shipment", async () => {
    const headers = await authHeader();

    const created = await request(app)
      .post("/create")
      .set(headers)
      .send({ code: "ABC123", product: "Bola", local: "Farroupilha" });
    expect(created.status).toBe(201);
    expect(created.body).toMatch(/^data:image\/png;base64,/);

    const found = await request(app).post("/searchProduct").set(headers).send({ code: "ABC123" });
    expect(found.body.Products[0].name).toBe("Bola");

    const updated = await request(app)
      .post("/update")
      .set(headers)
      .send({ code: "ABC123", product: "Bola", local: "Caxias do Sul" });
    expect(updated.status).toBe(200);

    const tracking = await request(app).post("/rastreio").send({ code: "ABC123" });
    expect(tracking.body).toContain("Caxias do Sul");
  });

  it("assigns the shipment to the logged-in user", async () => {
    const headers = await authHeader();
    await request(app).post("/create").set(headers).send({ code: "X1", product: "Caixa", userId: 999 });

    const tracking = await models.Tracking.findOne({ where: { code: "X1" } });
    const user = await models.User.findOne({ where: { name: "leo" } });
    expect(tracking?.userId).toBe(user?.id);
  });

  it("returns 404 for an unknown code", async () => {
    const headers = await authHeader();
    const res = await request(app).post("/update").set(headers).send({ code: "nope" });
    expect(res.status).toBe(404);
  });
});

describe("request validation", () => {
  it("rejects a login without a password, listing the problem", async () => {
    const res = await request(app).post("/login").send({ name: "leo" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid request body");
    expect(res.body.issues).toEqual([expect.objectContaining({ path: "password" })]);
  });

  it("checks the token before the body on staff routes", async () => {
    const res = await request(app).post("/create").send({});
    expect(res.status).toBe(401);
  });

  it("rejects a shipment without a product", async () => {
    const headers = await authHeader();
    const res = await request(app).post("/create").set(headers).send({ code: "ABC123" });

    expect(res.status).toBe(400);
    expect(res.body.issues).toEqual([expect.objectContaining({ path: "product" })]);
  });

  it("trims the tracking code", async () => {
    const headers = await authHeader();
    await request(app).post("/create").set(headers).send({ code: "  T1  ", product: "Caixa" });

    const found = await request(app).post("/searchProduct").set(headers).send({ code: "T1" });
    expect(found.status).toBe(200);
  });
});

describe("POST /verifyPass", () => {
  it("changes the password of the logged-in user", async () => {
    const headers = await authHeader();
    const res = await request(app)
      .post("/verifyPass")
      .set(headers)
      .send({ senhaAntiga: "secret123", novaSenha: "new-pass", confNovaSenha: "new-pass" });

    expect(res.status).toBe(200);
    expect((await login("leo", "new-pass")).status).toBe(200);
    expect((await login("leo", "secret123")).status).toBe(401);
  });

  it("rejects a wrong old password", async () => {
    const headers = await authHeader();
    const res = await request(app)
      .post("/verifyPass")
      .set(headers)
      .send({ senhaAntiga: "wrong", novaSenha: "a", confNovaSenha: "a" });
    expect(res.status).toBe(400);
  });
});

describe("public routes", () => {
  it("tells the customer when a code is unknown", async () => {
    const res = await request(app).post("/rastreio").send({ code: "nope" });
    expect(res.body).toBe("Nenhum produto encontrado");
  });

  it("accepts only valid Expo push tokens", async () => {
    const bad = await request(app).post("/token").send({ token: "abc" });
    const good = await request(app)
      .post("/token")
      .send({ token: "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]" });

    expect(bad.status).toBe(400);
    expect(good.status).toBe(204);
  });
});
