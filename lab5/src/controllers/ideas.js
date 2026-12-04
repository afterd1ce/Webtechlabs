const { z } = require("zod");
const service = require("../services/ideas");

const ideaCreateSchema = z.object({
  title: z.string().min(1).max(100),
  status: z.enum(["new", "approved", "rejected"]).default("new"),
  tags: z.array(z.string()).optional().default([]),
  votes: z.number().int().min(0).optional().default(0)
});

const ideaUpdateSchema = ideaCreateSchema.partial();

exports.getAll = (req, res) => {
  const data = service.getAll(req.query);
  res.json(data);
};

exports.getById = (req, res, next) => {
  try {
    const idea = service.getById(req.params.id);
    res.json(idea);
  } catch (err) { next(err); }
};

exports.create = (req, res, next) => {
  try {
    const parsed = ideaCreateSchema.parse(req.body);
    const newIdea = service.create(parsed);
    res.status(201).json(newIdea);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ message: "Ошибка валидации", details: err.errors });
    }
    next(err);
  }
};

exports.update = (req, res, next) => {
  try {
    const parsed = ideaUpdateSchema.parse(req.body);
    const updated = service.update(req.params.id, parsed);
    res.json(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ message: "Ошибка валидации", details: err.errors });
    }
    next(err);
  }
};

exports.delete = (req, res, next) => {
  try {
    service.delete(req.params.id);
    res.status(204).send();
  } catch (err) { next(err); }
};