const { z } = require("zod");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const ideaCreateSchema = z.object({
  title: z.string().min(1).max(100),
  status: z.enum(["new", "approved", "rejected"]).default("new"),
  votes: z.number().int().min(0).optional().default(0),
});
const ideaUpdateSchema = ideaCreateSchema.partial();

exports.getAll = async (req, res, next) => {
  try {
    // Возвращаем только идеи текущего пользователя
    const ideas = await prisma.idea.findMany({ where: { ownerId: req.user.userId } });
    res.json(ideas);
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const idea = await prisma.idea.findFirst({
      where: { id: Number(req.params.id), ownerId: req.user.userId },
    });
    if (!idea) return res.status(404).json({ message: "Идея не найдена" });
    res.json(idea);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const parsed = ideaCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({ message: "Ошибка валидации", details: parsed.error.errors });
    }
    const newIdea = await prisma.idea.create({
      data: { ...parsed.data, ownerId: req.user.userId },
    });
    res.status(201).json(newIdea);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const ideaId = Number(req.params.id);
    const existing = await prisma.idea.findFirst({
      where: { id: ideaId, ownerId: req.user.userId },
    });
    if (!existing) return res.status(404).json({ message: "Идея не найдена" });

    const parsed = ideaUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({ message: "Ошибка валидации", details: parsed.error.errors });
    }
    const updated = await prisma.idea.update({ where: { id: ideaId }, data: parsed.data });
    res.json(updated);
  } catch (err) { next(err); }
};

exports.delete = async (req, res, next) => {
  try {
    const ideaId = Number(req.params.id);
    const existing = await prisma.idea.findFirst({
      where: { id: ideaId, ownerId: req.user.userId },
    });
    if (!existing) return res.status(404).json({ message: "Идея не найдена" });

    await prisma.idea.delete({ where: { id: ideaId } });
    res.status(204).send();
  } catch (err) { next(err); }
};
