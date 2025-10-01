import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../utils/config.js';

export async function register({ name, email, password, role }) {
  const existing = await User.findOne({ email });
  if (existing) throw { status: 400, message: 'Email already registered' };
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const user = await User.create({ name, email, passwordHash, role });
  return user;
}

export async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) throw { status: 400, message: 'Invalid credentials' };
  const match = await user.comparePassword(password);
  if (!match) throw { status: 400, message: 'Invalid credentials' };
  const token = jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  return { token, user };
}

export async function getUserById(id) {
  return User.findById(id).select('-passwordHash');
}
