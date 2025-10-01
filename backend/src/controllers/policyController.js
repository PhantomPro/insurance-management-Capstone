// backend/src/controllers/policyController.js
import * as policyService from '../services/policyService.js';

// Public: list all policy products
export async function list(req, res, next) {
  try {
    const products = await policyService.listPolicyProducts();
    res.json(products);
  } catch (err) {
    next(err);
  }
}

// Public: get a product by ID
export async function getById(req, res, next) {
  try {
    const product = await policyService.getPolicyProductById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Policy product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

// Customer: purchase a policy
export async function purchase(req, res, next) {
  try {
    const { id } = req.params; // policyProductId
    const { startDate, termMonths, nominee } = req.body;

    const policy = await policyService.purchasePolicy(
      req.user.id,
      id,
      startDate,
      termMonths,
      nominee
    );

    res.status(201).json({ message: 'Policy purchased', policy });
  } catch (err) {
    next(err);
  }
}

// Customer: get all my policies
export async function myPolicies(req, res, next) {
  try {
    const policies = await policyService.getUserPolicies(req.user.id);
    res.json(policies);
  } catch (err) {
    next(err);
  }
}

// Customer: cancel my policy
export async function cancel(req, res, next) {
  try {
    const policy = await policyService.cancelUserPolicy(req.user.id, req.params.id);
    res.json({ message: 'Policy cancelled', policy });
  } catch (err) {
    next(err);
  }
}

// Admin: create a policy product
export async function createPolicyProduct(req, res, next) {
  try {
    const { code, title, description, premium, termMonths, minSumInsured } = req.body;

    const product = await policyService.createPolicyProduct({
      code,
      title,
      description,
      premium,
      termMonths,
      minSumInsured,
    });

    res.status(201).json({ message: 'Policy product created', product });
  } catch (err) {
    next(err);
  }
}
