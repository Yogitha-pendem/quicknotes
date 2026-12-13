import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();

function createToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function getCredentialsError(body, signingUp) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }
  if (signingUp && (typeof body.name !== 'string' || !body.name.trim())) {
    return 'Name is required.';
  }
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    return 'Enter a valid email address.';
  }
  if (typeof body.password === 'string' && Buffer.byteLength(body.password, 'utf8') > 72) {
    return 'Password cannot exceed 72 UTF-8 bytes.';
  }
  if (typeof body.password !== 'string' || body.password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return null;
}

router.post('/signup', async (req, res) => {
  const bodyError = getCredentialsError(req.body, true);
  if (bodyError) return res.status(400).json({ message: bodyError });

  const user = await User.create({
    name: req.body.name.trim(),
    email: req.body.email.trim().toLowerCase(),
    password: await bcrypt.hash(req.body.password, 12),
  });
  res.status(201).json({
    token: createToken(user),
    user: { id: user.id, name: user.name, email: user.email },
  });
});

router.post('/signin', async (req, res) => {
  const bodyError = getCredentialsError(req.body, false);
  if (bodyError) return res.status(400).json({ message: bodyError });

  const user = await User.findOne({ email: req.body.email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  res.json({
    token: createToken(user),
    user: { id: user.id, name: user.name, email: user.email },
  });
});

export default router;
