const fs = require('fs');

fs.writeFileSync('tests/api.test.js', `require('dotenv/config');
const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const app = require('../src/app');

let tokenA, tokenB, ideaAId;

beforeAll(async () => {
  // Очищаем базу перед тестами
  await prisma.idea.deleteMany({});
  await prisma.user.deleteMany({});

  const emailA = 'a_' + Date.now() + '@test.local';
  const emailB = 'b_' + Date.now() + '@test.local';

  const rA = await request(app).post('/api/auth/signup')
    .send({ email: emailA, password: 'password123' });
  tokenA = rA.body.token;

  const rB = await request(app).post('/api/auth/signup')
    .send({ email: emailB, password: 'password123' });
  tokenB = rB.body.token;

  const created = await request(app).post('/api/ideas')
    .set('Authorization', 'Bearer ' + tokenA)
    .send({ title: 'Idea A', status: 'new', tags: [], votes: 0 });
  ideaAId = created.body.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

test('GET /api/ideas без токена → 401', async () => {
  const res = await request(app).get('/api/ideas');
  expect(res.status).toBe(401);
});

test('signup + login работают', async () => {
  const email = 'login_' + Date.now() + '@test.local';
  await request(app).post('/api/auth/signup')
    .send({ email, password: 'password123' });
  const res = await request(app).post('/api/auth/login')
    .send({ email, password: 'password123' });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeTruthy();
});

test('Чужая идея → 404 (изоляция данных)', async () => {
  const res = await request(app).get('/api/ideas/' + ideaAId)
    .set('Authorization', 'Bearer ' + tokenB);
  expect(res.status).toBe(404);
});
`);

console.log('✓ tests/api.test.js перезаписан');
