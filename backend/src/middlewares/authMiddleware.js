import jwt from 'jsonwebtoken';
import { config } from '../utils/config.js';
import * as authService from '../services/authService.js';

export async function authMiddleware(req, res, next) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
  const token = h.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await authService.getUserById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    req.user = { id: user._id.toString(), role: user.role, email: user.email };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}
