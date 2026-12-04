const { z } = require('zod');
const service = require('../services/ideas');

const createSchema = z.object({
  title: z.string().min(1).max(100),
  status: z.enum(['new', 'approved', 'rejected']).default('new'),
  tags: z.array(z.string()).optional().default([]),
  votes: z.number().int().min(0).optional().default(0),
});
const updateSchema = createSchema.partial();

exports.list = async (req, res, next) => {
  try {
    const { q, status } = req.query;
    const items = await service.listForUser(req.user.id, { q, status });
    res.json(items);
  } catch (e) { next(e); }
};

exports.detail = async (req, res, next) => {
  try {
    const idea = await service.findByIdForUser(+req.params.id, req.user.id);
    if (!idea) return res.status(404).json({ message: 'Not found' });
    res.json(idea);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const idea = await service.create(req.user.id, data);
    res.status(201).json(idea);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ message: 'Validation error', details: err.errors });
    }
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const idea = await service.update(+req.params.id, req.user.id, data);
    if (!idea) return res.status(404).json({ message: 'Not found' });
    res.json(idea);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ message: 'Validation error', details: err.errors });
    }
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await service.remove(+req.params.id, req.user.id);
    if (!ok) return res.status(404).json({ message: 'Not found' });
    res.status(204).send();
  } catch (e) { next(e); }
};
