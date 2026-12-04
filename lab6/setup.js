const fs = require('fs');
const path = require('path');

// Создаём папки
['prisma', 'src/controllers', 'src/routes', 'src/middleware', 'src/services', 'tests'].forEach(dir => {
  fs.mkdirSync(dir, { recursive: true });
});

// .env
fs.writeFileSync('.env', `DATABASE_URL="file:./dev.db"
JWT_SECRET="lab6-super-secret-jwt-key-minimum-32-chars-long!"
PORT=3000
`);

// prisma/schema.prisma
fs.writeFileSync('prisma/schema.prisma', `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           Int    @id @default(autoincrement())
  email        String @unique
  passwordHash String
  ideas        Idea[]
}

model Idea {
  id      Int    @id @default(autoincrement())
  title   String
  status  String @default("new")
  votes   Int    @default(0)
  tags    String @default("[]")
  ownerId Int
  owner   User   @relation(fields: [ownerId], references: [id])
}
`);

// prisma/seed.js
fs.writeFileSync('prisma/seed.js', `const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() { console.log('Seed: no default data.'); }
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
`);

// src/middleware/auth.js
fs.writeFileSync('src/middleware/auth.js', `const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'No token' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = auth;
`);

// src/controllers/auth.js
fs.writeFileSync('src/controllers/auth.js', `const { z } = require('zod');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
const loginSchema = signupSchema;

function signToken(userId) {
  return jwt.sign(
    { sub: String(userId) },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

exports.signup = async (req, res, next) => {
  try {
    const { email, password } = signupSchema.parse(req.body);
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash },
    });
    res.status(201).json({ token: signToken(user.id), userId: user.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ message: 'Validation error', details: err.errors });
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    res.json({ token: signToken(user.id), userId: user.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(422).json({ message: 'Validation error', details: err.errors });
    }
    next(err);
  }
};
`);

// src/routes/auth.js
fs.writeFileSync('src/routes/auth.js', `const { Router } = require('express');
const ctrl = require('../controllers/auth');
const router = Router();

router.post('/signup', ctrl.signup);
router.post('/login', ctrl.login);

module.exports = router;
`);

// src/services/ideas.js
fs.writeFileSync('src/services/ideas.js', `const { PrismaClient } = require('@prisma/client');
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
`);

// src/controllers/ideas.js
fs.writeFileSync('src/controllers/ideas.js', `const { z } = require('zod');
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
`);

// src/routes/ideas.js
fs.writeFileSync('src/routes/ideas.js', `const { Router } = require('express');
const ctrl = require('../controllers/ideas');
const auth = require('../middleware/auth');
const router = Router();

router.use(auth);
router.get('/', ctrl.list);
router.get('/:id', ctrl.detail);
router.post('/', ctrl.create);
router.patch('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
`);

// src/app.js
fs.writeFileSync('src/app.js', `const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const ideasRoutes = require('./routes/ideas');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(morgan('dev'));
app.use(express.json({ limit: '100kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/ideas', ideasRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const body = { message: err.message || 'Internal server error' };
  if (err.details) body.details = err.details;
  res.status(status).json(body);
});

module.exports = app;
`);

// src/server.js
fs.writeFileSync('src/server.js', `require('dotenv/config');
const app = require('./app');
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(\`API listening on http://localhost:\${port}\`));
`);

// tests/api.test.js
fs.writeFileSync('tests/api.test.js', `const request = require('supertest');
const app = require('../src/app');

let tokenA, tokenB, ideaAId;

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-at-least-32-characters-long';
  const rA = await request(app).post('/api/auth/signup')
    .send({ email: 'a@test.local', password: 'password123' });
  tokenA = rA.body.token;

  const rB = await request(app).post('/api/auth/signup')
    .send({ email: 'b@test.local', password: 'password123' });
  tokenB = rB.body.token;

  const created = await request(app).post('/api/ideas')
    .set('Authorization', \`Bearer \${tokenA}\`)
    .send({ title: 'Idea A', status: 'new', tags: [], votes: 0 });
  ideaAId = created.body.id;
});

test('GET /api/ideas без токена → 401', async () => {
  const res = await request(app).get('/api/ideas');
  expect(res.status).toBe(401);
});

test('signup + login работают', async () => {
  const res = await request(app).post('/api/auth/login')
    .send({ email: 'a@test.local', password: 'password123' });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeTruthy();
});

test('Чужая идея → 404 (изоляция данных)', async () => {
  const res = await request(app).get(\`/api/ideas/\${ideaAId}\`)
    .set('Authorization', \`Bearer \${tokenB}\`);
  expect(res.status).toBe(404);
});
`);

// package.json скрипты
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.scripts = {
  dev: "node src/server.js",
  test: "jest --runInBand",
  seed: "node prisma/seed.js"
};
pkg.prisma = { seed: "node prisma/seed.js" };
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));

console.log('✓ Все файлы созданы');
