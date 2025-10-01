import express from 'express';
import * as ctrl from '../controllers/paymentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { permit } from '../middlewares/roleMiddleware.js';

const r = express.Router();

// Customer: record a payment (expects userPolicyId in body or param)
r.post('/', authMiddleware, permit('customer'), ctrl.record);

// Customer: view my payments
r.get('/my', authMiddleware, permit('customer'), ctrl.myPayments);

// Admin: view all payments
r.get('/', authMiddleware, permit('admin'), ctrl.allPayments);

export default r;
