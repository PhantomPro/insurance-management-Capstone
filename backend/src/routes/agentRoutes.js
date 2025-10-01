import express from 'express';
import * as ctrl from '../controllers/agentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { permit } from '../middlewares/roleMiddleware.js';
const r = express.Router();
r.get('/', authMiddleware, permit('admin'), ctrl.listAgents);
r.post('/', authMiddleware, permit('admin'), ctrl.createAgent);
r.put('/:agentId/assign', authMiddleware, permit('admin'), ctrl.assignAgent);
r.put('/policies/:id/approve', authMiddleware, permit('agent'), ctrl.approvePolicy);
r.put('/policies/:id/reject', authMiddleware, permit('agent'), ctrl.rejectPolicy);

export default r;
