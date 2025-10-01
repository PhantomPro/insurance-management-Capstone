import Claim from '../models/Claim.js';
import UserPolicy from '../models/UserPolicy.js';

export async function createClaim(userId, userPolicyId, description) {
  const policy = await UserPolicy.findById(userPolicyId);
  if (!policy) throw new Error('Policy not found');
  if (policy.userId.toString() !== userId.toString()) throw new Error('Not your policy');

  return Claim.create({
    userId,
    policyId: userPolicyId,
    description,
    status: 'PENDING'
  });
}

export async function listClaimsForUser(userId) {
  return Claim.find({ userId }).populate('policyId').sort({ createdAt: -1 });
}

export async function listAllClaims() {
  return Claim.find().populate('userId policyId').sort({ createdAt: -1 });
}

export async function approveClaim(claimId) {
  const claim = await Claim.findById(claimId);
  if (!claim) throw new Error('Claim not found');
  claim.status = 'APPROVED';
  claim.resolvedAt = new Date();
  return claim.save();
}

export async function rejectClaim(claimId) {
  const claim = await Claim.findById(claimId);
  if (!claim) throw new Error('Claim not found');
  claim.status = 'REJECTED';
  claim.resolvedAt = new Date();
  return claim.save();
}
