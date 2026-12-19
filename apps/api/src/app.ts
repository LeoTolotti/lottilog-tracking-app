import {
  createRequest,
  loginRequest,
  notificationsRequest,
  rastreioRequest,
  routes,
  searchProductRequest,
  tokenRequest,
  updateRequest,
  verifyPassRequest,
  type CreateRequest,
  type LoginRequest,
  type NotificationsRequest,
  type RastreioRequest,
  type SearchProductRequest,
  type TokenRequest,
  type UpdateRequest,
  type VerifyPassRequest,
} from "@lottilog/shared";
import cors from "cors";
import express, { type ErrorRequestHandler, type Express } from "express";
import { engine } from "express-handlebars";
import { Expo, type ExpoPushMessage } from "expo-server-sdk";
import path from "node:path";
import QRCode from "qrcode";
import { currentUser, requireAuth, signToken } from "./auth";
import type { Models } from "./models";
import { validateBody, type ValidatedRequest } from "./validate";

/** The part of the Expo SDK the API uses; tests pass a fake. */
export type PushClient = Pick<Expo, "chunkPushNotifications" | "sendPushNotificationsAsync">;

export interface AppOptions {
  models: Models;
  jwtSecret: string;
  expo?: PushClient;
}

/**
 * Builds the Express app. Receives the Sequelize models so tests can use an
 * in-memory database.
 */
export function createApp({ models, jwtSecret, expo = new Expo() }: AppOptions): Express {
  const { User, Tracking, Product, Token } = models;
  const auth = requireAuth(jwtSecret);
  const app = express();

  app.use(cors());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.engine("handlebars", engine());
  app.set("view engine", "handlebars");
  // src/ and dist/ sit at the same depth, so this resolves to apps/api/views
  app.set("views", path.join(__dirname, "..", "views"));

  // ---- Public routes ----

  app.post(routes.login, validateBody(loginRequest), async (req: ValidatedRequest<LoginRequest>, res) => {
    const { name, password } = req.body;
    const user = await User.findOne({ where: { name } });
    if (!user || !(await user.checkPassword(password))) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    res.json({ user: user.toJSON(), token: signToken(user, jwtSecret) });
  });

  // Public tracking lookup used by customers
  app.post(routes.rastreio, validateBody(rastreioRequest), async (req: ValidatedRequest<RastreioRequest>, res) => {
    const tracking = await Tracking.findOne({
      where: { code: req.body.code },
      include: [{ model: Product }],
    });
    const product = tracking?.Products?.[0];
    if (!tracking || !product) {
      res.json("Nenhum produto encontrado");
      return;
    }
    res.json(`Sua encomenda ${product.name} já está a caminho ${tracking.local}.`);
  });

  // Devices register their Expo push token to receive notifications
  app.post(routes.token, validateBody(tokenRequest), async (req: ValidatedRequest<TokenRequest>, res) => {
    const { token } = req.body;
    if (!Expo.isExpoPushToken(token)) {
      res.status(400).json({ error: "Invalid Expo push token" });
      return;
    }
    await Token.findOrCreate({ where: { token } });
    res.status(204).send();
  });

  // ---- Authenticated routes ----

  app.post(routes.verifyPass, auth, validateBody(verifyPassRequest), async (req: ValidatedRequest<VerifyPassRequest>, res) => {
    const { senhaAntiga, novaSenha, confNovaSenha } = req.body;
    const user = await User.findByPk(currentUser(req).id);
    if (!user || !(await user.checkPassword(senhaAntiga))) {
      res.status(400).json("Senha antiga não confere");
      return;
    }
    if (!novaSenha || novaSenha !== confNovaSenha) {
      res.status(400).json("Nova Senha e Confirmação não conferem!");
      return;
    }
    user.password = novaSenha;
    await user.save();
    res.json("Senha atualizada com sucesso!");
  });

  app.post(routes.create, auth, validateBody(createRequest), async (req: ValidatedRequest<CreateRequest>, res) => {
    const { code, local, product } = req.body;
    const tracking = await Tracking.create({ userId: currentUser(req).id, code, local });
    await Product.create({ trackingId: tracking.id, name: product });
    res.status(201).json(await QRCode.toDataURL(code));
  });

  app.post(routes.searchProduct, auth, validateBody(searchProductRequest), async (req: ValidatedRequest<SearchProductRequest>, res) => {
    const tracking = await Tracking.findOne({
      where: { code: req.body.code },
      include: [{ model: Product }],
    });
    if (!tracking) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(tracking);
  });

  app.post(routes.update, auth, validateBody(updateRequest), async (req: ValidatedRequest<UpdateRequest>, res) => {
    const tracking = await Tracking.findOne({
      where: { code: req.body.code },
      include: [{ model: Product }],
    });
    if (!tracking) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

    if (req.body.local !== undefined) tracking.local = req.body.local;
    await tracking.save();
    const product = tracking.Products?.[0];
    if (product && req.body.product) {
      product.name = req.body.product;
      await product.save();
    }
    res.json("Dados foram atualizados com sucesso!");
  });

  app.post(routes.notifications, auth, validateBody(notificationsRequest), async (req: ValidatedRequest<NotificationsRequest>, res) => {
    const { recipient, title, message } = req.body;
    const tokens: string[] = recipient
      ? [recipient]
      : (await Token.findAll()).map((t) => t.token);

    const messages: ExpoPushMessage[] = tokens
      .filter((token) => Expo.isExpoPushToken(token))
      .map((to) => ({ to, sound: "default", title, body: message }));

    const tickets = [];
    for (const chunk of expo.chunkPushNotifications(messages)) {
      tickets.push(...(await expo.sendPushNotificationsAsync(chunk)));
    }
    res.json({ sent: messages.length, tickets });
  });

  // Admin page to send push notifications
  app.get("/", (_req, res) => res.render("mensagem"));

  const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  };
  app.use(handleError);

  return app;
}
