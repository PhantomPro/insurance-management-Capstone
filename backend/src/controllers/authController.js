import * as authService from '../services/authService.js';
import bcrypt from 'bcryptjs';

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const user = await authService.register({ name, email, password, role });
    res.status(201).json({ message: 'registered', user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { token, user } = await authService.login({ email, password });
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
}

export async function me(req, res, next) {
  try {
    const u = await authService.getUserById(req.user.id);
    res.json({ user: u });
  } catch (err) { next(err); }
}
