import User from '../models/User.js';
import UserPolicy from '../models/UserPolicy.js';

export async function listAgents() {
  return User.find({ role: 'agent' }).select('-passwordHash');
}

export async function createAgent({ name, email, passwordHash }) {
  const existing = await User.findOne({ email });
  if (existing) throw { status: 400, message: 'Email already exists' };
  return User.create({ name, email, passwordHash, role: 'agent' });
}

export async function assignAgentToPolicy(agentId, policyId) {
  const agent = await User.findById(agentId);
  if (!agent || agent.role !== 'agent') {
    throw { status: 400, message: 'Invalid agent' };
  }

  const policy = await UserPolicy.findById(policyId);
  if (!policy) {
    throw { status: 404, message: 'Policy not found' };
  }

  policy.assignedAgentId = agent._id;
  await policy.save();

  return policy;
}
