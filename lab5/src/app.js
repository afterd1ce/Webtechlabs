const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const ideasRouter = require("./routes/ideas");

const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "100kb" }));

// Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API идей «Лайк за мысль»",
      version: "1.0.0",
      description: "REST API для платформы сбора идей",
    },
    servers: [{ url: "http://localhost:3000" }],
  },
  apis: ["./src/routes/*.js"],
};
const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Маршруты
app.use("/api/ideas", ideasRouter);

// 404 (если маршрут не найден)
app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не найден" });
});

// Централизованный обработчик ошибок
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const body = { message: err.message || "Внутренняя ошибка сервера" };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

module.exports = app;