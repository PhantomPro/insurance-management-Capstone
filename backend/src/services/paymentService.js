import Payment from '../models/Payment.js';
import UserPolicy from '../models/UserPolicy.js';

export async function recordPayment(userId, { userPolicyId, amount, method, reference }) {
  const policy = await UserPolicy.findById(userPolicyId);
  if (!policy) throw new Error('Policy not found');
  if (policy.userId.toString() !== userId.toString()) throw new Error('Not your policy');

  return Payment.create({
    userId,
    userPolicyId,
    amount,
    method: method || 'SIMULATED',
    reference,
    status: 'SUCCESS'
  });
}

export async function listPaymentsForUser(userId) {
  return Payment.find({ userId }).sort({ createdAt: -1 });
}

export async function listAllPayments() {
  return Payment.find().populate('userId userPolicyId').sort({ createdAt: -1 });
}
