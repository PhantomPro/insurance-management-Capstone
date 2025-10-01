import express from 'express';
import * as controller from '../controllers/policyController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { permit } from '../middlewares/roleMiddleware.js';

const r = express.Router();

// Public: list all policy products
r.get('/', controller.list);

// Public: get one product by ID
r.get('/product/:id', controller.getById);

// Customer: purchase a policy
r.post('/:id/purchase', authMiddleware, permit('customer'), controller.purchase);

// Customer: view my policies
r.get('/user/my', authMiddleware, permit('customer'), controller.myPolicies);

// Customer: cancel my policy
r.put('/user/my/:id/cancel', authMiddleware, permit('customer'), controller.cancel);

// Admin: create new policy product
r.post('/', authMiddleware, permit('admin'), controller.createPolicyProduct);

export default r;
