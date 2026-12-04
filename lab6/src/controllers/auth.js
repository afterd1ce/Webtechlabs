const { z } = require('zod');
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
