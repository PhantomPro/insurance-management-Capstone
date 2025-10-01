import Claim from '../models/Claim.js';
import UserPolicy from '../models/UserPolicy.js';

// Customer submits a claim
export async function submit(req, res, next) {
  try {
    const { userPolicyId, description } = req.body;
    if (!userPolicyId || !description) {
      return res.status(400).json({ message: "userPolicyId and description are required" });
    }

    const policy = await UserPolicy.findById(userPolicyId);
    if (!policy) return res.status(404).json({ message: "Policy not found" });
    if (policy.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your policy" });
    }

    const claim = await Claim.create({
      userId: req.user.id,
      policyId: userPolicyId,
      description,
      status: 'PENDING'
    });

    res.status(201).json({ message: "Claim submitted", claim });
  } catch (e) {
    next(e);
  }
}

// List claims (filtered by role)
export async function list(req, res, next) {
  try {
    let claims;
    if (req.user.role === 'customer') {
      claims = await Claim.find({ userId: req.user.id }).populate('policyId');
    } else {
      claims = await Claim.find().populate('userId policyId');
    }
    res.json({ claims });
  } catch (e) {
    next(e);
  }
}

// Get one claim by ID
export async function getById(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).populate('userId policyId');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    // customers can only view their own claims
    if (req.user.role === 'customer' && claim.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json({ claim });
  } catch (e) {
    next(e);
  }
}

// Update claim status (Admin/Agent only)
export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    claim.status = status;
    if (status !== 'PENDING') {
      claim.resolvedAt = new Date();
    }
    await claim.save();

    res.json({ message: `Claim ${status.toLowerCase()}`, claim });
  } catch (e) {
    next(e);
  }
}
