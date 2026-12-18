const express = require("express");
const cors = require("cors");
const QRCode = require("qrcode");
const { Expo } = require("expo-server-sdk");
const exphbs = require("express-handlebars");
const path = require("path");
const { signToken, requireAuth } = require("./auth");

/**
 * Builds the Express app. Receives the Sequelize models so tests can use an
 * in-memory database.
 */
function createApp({ models, jwtSecret, expo = new Expo() }) {
  const { User, Tracking, Product, Token } = models;
  const auth = requireAuth(jwtSecret);
  const app = express();

  app.use(cors());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "assets")));
  app.engine("handlebars", exphbs.engine());
  app.set("view engine", "handlebars");
  app.set("views", path.join(__dirname, "..", "views"));

  // ---- Public routes ----

  app.post("/login", async (req, res) => {
    const { name, password } = req.body;
    if (!name || !password) {
      return res.status(400).json({ error: "Name and password are required" });
    }
    const user = await User.findOne({ where: { name } });
    if (!user || !(await user.checkPassword(password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    res.json({ user: user.toJSON(), token: signToken(user, jwtSecret) });
  });

  // Public tracking lookup used by customers
  app.post("/rastreio", async (req, res) => {
    const tracking = await Tracking.findOne({
      where: { code: req.body.code },
      include: [{ model: Product }],
    });
    if (!tracking) {
      return res.json("Nenhum produto encontrado");
    }
    res.json(
      `Sua encomenda ${tracking.Products[0].name} já está a caminho ${tracking.local}.`
    );
  });

  // Devices register their Expo push token to receive notifications
  app.post("/token", async (req, res) => {
    const { token } = req.body;
    if (!Expo.isExpoPushToken(token)) {
      return res.status(400).json({ error: "Invalid Expo push token" });
    }
    await Token.findOrCreate({ where: { token } });
    res.status(204).send();
  });

  // ---- Authenticated routes ----

  app.post("/verifyPass", auth, async (req, res) => {
    const { senhaAntiga, novaSenha, confNovaSenha } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user || !(await user.checkPassword(senhaAntiga))) {
      return res.status(400).json("Senha antiga não confere");
    }
    if (!novaSenha || novaSenha !== confNovaSenha) {
      return res.status(400).json("Nova Senha e Confirmação não conferem!");
    }
    user.password = novaSenha;
    await user.save();
    res.json("Senha atualizada com sucesso!");
  });

  app.post("/create", auth, async (req, res) => {
    const { code, local, product } = req.body;
    if (!code || !product) {
      return res.status(400).json({ error: "Code and product are required" });
    }
    const tracking = await Tracking.create({ userId: req.user.id, code, local });
    await Product.create({ trackingId: tracking.id, name: product });
    res.status(201).json(await QRCode.toDataURL(code));
  });

  app.post("/searchProduct", auth, async (req, res) => {
    const tracking = await Tracking.findOne({
      where: { code: req.body.code },
      include: [{ model: Product }],
    });
    if (!tracking) return res.status(404).json({ error: "Product not found" });
    res.json(tracking);
  });

  app.post("/update", auth, async (req, res) => {
    const tracking = await Tracking.findOne({
      where: { code: req.body.code },
      include: [{ model: Product }],
    });
    if (!tracking) return res.status(404).json({ error: "Product not found" });

    tracking.local = req.body.local;
    await tracking.save();
    if (tracking.Products[0] && req.body.product) {
      tracking.Products[0].name = req.body.product;
      await tracking.Products[0].save();
    }
    res.json("Dados foram atualizados com sucesso!");
  });

  app.post("/notifications", auth, async (req, res) => {
    const { recipient, title, message } = req.body;
    const tokens = recipient
      ? [recipient]
      : (await Token.findAll({ raw: true })).map((t) => t.token);

    const messages = tokens
      .filter((token) => Expo.isExpoPushToken(token))
      .map((to) => ({ to, sound: "default", title, body: message }));

    const tickets = [];
    for (const chunk of expo.chunkPushNotifications(messages)) {
      tickets.push(...(await expo.sendPushNotificationsAsync(chunk)));
    }
    res.json({ sent: messages.length, tickets });
  });

  // Admin page to send push notifications
  app.get("/", (req, res) => res.render("mensagem"));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = { createApp };
