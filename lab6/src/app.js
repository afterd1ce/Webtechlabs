const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const authRouter = require("./routes/auth");
const ideasRouter = require("./routes/ideas");

const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "100kb" }));

app.use("/api/auth", authRouter);
app.use("/api/ideas", ideasRouter);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не найден" });
});

// Централизованная обработка ошибок
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const body = { message: err.message || "Внутренняя ошибка сервера" };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

module.exports = app;
