const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function encodeTags(tags) { return JSON.stringify(tags || []); }
function decodeTags(raw) {
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}
function toDto(idea) {
  return {
    id: idea.id,
    title: idea.title,
    status: idea.status,
    votes: idea.votes,
    tags: decodeTags(idea.tags),
    ownerId: idea.ownerId,
  };
}

exports.listForUser = async (ownerId, { q, status }) => {
  const where = { ownerId };
  if (status) where.status = status;
  if (q) where.title = { contains: q };
  const rows = await prisma.idea.findMany({ where, orderBy: { id: 'desc' } });
  return rows.map(toDto);
};

exports.findByIdForUser = async (id, ownerId) => {
  const idea = await prisma.idea.findFirst({ where: { id, ownerId } });
  return idea ? toDto(idea) : null;
};

exports.create = async (ownerId, data) => {
  const idea = await prisma.idea.create({
    data: {
      title: data.title,
      status: data.status ?? 'new',
      votes: data.votes ?? 0,
      tags: encodeTags(data.tags ?? []),
      ownerId,
    },
  });
  return toDto(idea);
};

exports.update = async (id, ownerId, data) => {
  const existing = await prisma.idea.findFirst({ where: { id, ownerId } });
  if (!existing) return null;
  const patch = {};
  if (data.title !== undefined) patch.title = data.title;
  if (data.status !== undefined) patch.status = data.status;
  if (data.votes !== undefined) patch.votes = data.votes;
  if (data.tags !== undefined) patch.tags = encodeTags(data.tags);
  const idea = await prisma.idea.update({ where: { id }, data: patch });
  return toDto(idea);
};

exports.remove = async (id, ownerId) => {
  const existing = await prisma.idea.findFirst({ where: { id, ownerId } });
  if (!existing) return false;
  await prisma.idea.delete({ where: { id } });
  return true;
};
