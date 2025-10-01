import * as agentService from '../services/agentService.js';
import * as policyService from '../services/policyService.js';

export async function listAgents(req, res, next) {
  try {
    const list = await agentService.listAgents();
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function createAgent(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const bcrypt = await import('bcryptjs');
    const salt = await bcrypt.default.genSalt(10);
    const hash = await bcrypt.default.hash(password, salt);
    const agent = await agentService.createAgent({ name, email, passwordHash: hash });
    res.status(201).json(agent);
  } catch (e) {
    next(e);
  }
}

export async function assignAgent(req, res, next) {
  try {
    const { policyId } = req.body;
    const { agentId } = req.params;

    const updatedPolicy = await agentService.assignAgentToPolicy(agentId, policyId);

    res.json({
      message: 'Agent assigned successfully',
      policy: updatedPolicy
    });
  } catch (e) {
    next(e);
  }
}

export async function approvePolicy(req, res, next) {
  try {
    const { id } = req.params;
    const policy = await policyService.approvePolicy(id, req.user.id);
    res.json({ message: 'Policy approved successfully', policy });
  } catch (err) {
    next(err);
  }
}

export async function rejectPolicy(req, res, next) {
  try {
    const { id } = req.params;
    const policy = await policyService.rejectPolicy(id, req.user.id);
    res.json({ message: 'Policy rejected successfully', policy });
  } catch (err) {
    next(err);
  }
}
