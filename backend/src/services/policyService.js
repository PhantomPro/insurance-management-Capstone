// backend/src/services/policyService.js
import PolicyProduct from '../models/PolicyProduct.js';
import UserPolicy from '../models/UserPolicy.js';

export async function listPolicyProducts() {
  return PolicyProduct.find();
}

export async function getPolicyProductById(id) {
  return PolicyProduct.findById(id);
}

export async function createPolicyProduct(data) {
  const exists = await PolicyProduct.findOne({ code: data.code });
  if (exists) throw { status: 400, message: 'Policy code already exists' };
  return PolicyProduct.create(data);
}

export async function purchasePolicy(userId, policyProductId, startDate, termMonths, nominee) {
  const product = await PolicyProduct.findById(policyProductId);
  if (!product) throw { status: 404, message: 'Policy product not found' };

  const s = new Date(startDate);
  const e = new Date(s);
  e.setMonth(e.getMonth() + (termMonths || product.termMonths));

  return UserPolicy.create({
    userId,
    policyProductId,
    startDate: s,
    endDate: e,
    premiumPaid: product.premium,
    nominee,
  });
}

export async function getUserPolicies(userId) {
  return UserPolicy.find({ userId }).populate('policyProductId');
}

export async function cancelUserPolicy(userId, policyId) {
  const policy = await UserPolicy.findById(policyId);
  if (!policy) throw { status: 404, message: 'Policy not found' };
  if (!policy.userId.equals(userId)) throw { status: 403, message: 'Not your policy' };

  policy.status = 'CANCELLED';
  await policy.save();
  return policy;
}

export async function approvePolicy(policyId, agentId) {
  const policy = await UserPolicy.findById(policyId);
  if (!policy) throw { status: 404, message: 'Policy not found' };
  
  // Check if the agent is assigned to this policy
  if (!policy.assignedAgentId || !policy.assignedAgentId.equals(agentId)) {
    throw { status: 403, message: 'You are not assigned to this policy' };
  }

  policy.status = 'APPROVED';
  policy.approvedBy = agentId;
  policy.approvedAt = new Date();
  await policy.save();

  return policy;
}

export async function rejectPolicy(policyId, agentId) {
  const policy = await UserPolicy.findById(policyId);
  if (!policy) throw { status: 404, message: 'Policy not found' };
  
  // Check if the agent is assigned to this policy
  if (!policy.assignedAgentId || !policy.assignedAgentId.equals(agentId)) {
    throw { status: 403, message: 'You are not assigned to this policy' };
  }

  policy.status = 'REJECTED';
  policy.rejectedBy = agentId;
  policy.rejectedAt = new Date();
  await policy.save();

  return policy;
}
