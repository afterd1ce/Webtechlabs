const express = require("express");
const controller = require("../controllers/ideas");
const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Idea:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         id:
 *           type: integer
 *         title:
 *           type: string
 *         status:
 *           type: string
 *           enum: [new, approved, rejected]
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         votes:
 *           type: integer
 */

/**
 * @swagger
 * /api/ideas:
 *   get:
 *     summary: Получить список идей
 *     tags: [Ideas]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Список идей
 */
router.get("/", controller.getAll);

/**
 * @swagger
 * /api/ideas/{id}:
 *   get:
 *     summary: Получить идею по ID
 *     tags: [Ideas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Идея найдена
 *       404:
 *         description: Не найдена
 */
router.get("/:id", controller.getById);

/**
 * @swagger
 * /api/ideas:
 *   post:
 *     summary: Создать идею
 *     tags: [Ideas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Idea'
 *     responses:
 *       201:
 *         description: Создано
 *       422:
 *         description: Ошибка валидации
 */
router.post("/", controller.create);

/**
 * @swagger
 * /api/ideas/{id}:
 *   patch:
 *     summary: Обновить идею
 *     tags: [Ideas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Idea'
 *     responses:
 *       200:
 *         description: Обновлено
 *       422:
 *         description: Ошибка валидации
 */
router.patch("/:id", controller.update);

/**
 * @swagger
 * /api/ideas/{id}:
 *   delete:
 *     summary: Удалить идею
 *     tags: [Ideas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Удалено
 *       404:
 *         description: Не найдено
 */
router.delete("/:id", controller.delete);

module.exports = router;