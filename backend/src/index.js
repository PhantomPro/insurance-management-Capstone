// backend/src/index.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
// Import models
import User from './models/User.js';
import UserPolicy from './models/UserPolicy.js';
import PolicyProduct from './models/PolicyProduct.js';
import Payment from './models/Payment.js';
import Claim from './models/Claim.js';

// Import route files
import agentRoutes from './routes/agentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import policyRoutes from './routes/policyRoutes.js';
import claimRoutes from './routes/claimRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// ===== MongoDB Connection =====
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/insurance_capstone';
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// All models are now imported from their respective files

// ===== JWT Middleware =====
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'No token' });
  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = decoded;
    next();
  });
};

// Role checker
const permit = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};

// ===== Auth Routes =====
app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = new User({ name, email, passwordHash, role: 'customer' });
    await user.save();

    res.status(201).json({ message: 'registered', user: { id: user._id, name, email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/v1/auth/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select('-passwordHash');
  res.json(user);
});

// ===== Policy Routes =====
app.get('/api/v1/policies', async (req, res) => {
  const products = await PolicyProduct.find();
  res.json(products);
});

app.get('/api/v1/policies/product/:id', async (req, res) => {
  const product = await PolicyProduct.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });
  res.json(product);
});

app.post('/api/v1/policies', authMiddleware, permit('admin'), async (req, res) => {
  const { code, title, description, premium, termMonths, minSumInsured } = req.body;
  const exists = await PolicyProduct.findOne({ code });
  if (exists) return res.status(400).json({ message: 'Code exists' });
  const product = await PolicyProduct.create({ code, title, description, premium, termMonths, minSumInsured });
  res.status(201).json({ message: 'Policy product created', product });
});

app.delete('/api/v1/policies/:id', authMiddleware, permit('admin'), async (req, res) => {
  try {
    const product = await PolicyProduct.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Policy not found' });
    res.json({ message: 'Policy deleted', product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/policies/:id/purchase', authMiddleware, permit('customer'), async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, termMonths, nominee } = req.body;
    const product = await PolicyProduct.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Handle date parsing with fallback to current date
    const s = startDate ? new Date(startDate) : new Date();
    if (isNaN(s.getTime())) {
      return res.status(400).json({ message: 'Invalid startDate format' });
    }

    const e = new Date(s);
    e.setMonth(e.getMonth() + (termMonths || product.termMonths || 12));

    const policy = await UserPolicy.create({
      userId: req.user.id,
      policyProductId: id,
      startDate: s,
      endDate: e,
      nominee,
    });
    res.status(201).json({ message: 'Policy purchased', policy });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/v1/policies/user/my', authMiddleware, permit('customer'), async (req, res) => {
  const policies = await UserPolicy.find({ userId: req.user.id }).populate('policyProductId');
  res.json(policies);
});

app.put('/api/v1/policies/user/my/:id/cancel', authMiddleware, permit('customer'), async (req, res) => {
  const policy = await UserPolicy.findById(req.params.id);
  if (!policy) return res.status(404).json({ message: 'Policy not found' });
  if (policy.userId.toString() !== req.user.id) return res.status(403).json({ message: 'Not your policy' });
  policy.status = 'CANCELLED';
  await policy.save();
  res.json({ message: 'Policy cancelled', policy });
});

// ===== Agent Routes =====
app.post('/api/v1/agents', authMiddleware, permit('admin'), async (req, res) => {
  const { name, email, password } = req.body;
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const agent = await User.create({ name, email, passwordHash, role: 'agent' });
  res.status(201).json({ message: 'Agent created', agent: { id: agent._id, name, email, role: agent.role } });
});

app.get('/api/v1/agents', authMiddleware, permit('admin'), async (req, res) => {
  const agents = await User.find({ role: 'agent' }).select('-passwordHash');
  res.json(agents);
});

app.delete('/api/v1/agents/:id', authMiddleware, permit('admin'), async (req, res) => {
  try {
    const agent = await User.findByIdAndDelete(req.params.id);
    if (!agent) return res.status(404).json({ message: 'Agent not found' });
    res.json({ message: 'Agent deleted', agent });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/v1/agents/:agentId/assign', authMiddleware, permit('admin'), async (req, res) => {
  const { policyId } = req.body;
  const policy = await UserPolicy.findById(policyId);
  if (!policy) return res.status(404).json({ message: 'Policy not found' });
  policy.assignedAgentId = req.params.agentId;
  await policy.save();
  res.json({ message: 'Agent assigned', policy });
});

// List policies assigned to an agent
app.get('/api/v1/agents/:agentId/policies', authMiddleware, async (req, res) => {
  try {
    // Allow admin to see any agent's policies, or agents to see their own
    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;
    const requestedAgentId = req.params.agentId;
    
    console.log('Agent policies request:', { currentUserId, currentUserRole, requestedAgentId });
    
    // Check if user is admin or if they're requesting their own policies
    if (currentUserRole !== 'admin' && currentUserId !== requestedAgentId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const policies = await UserPolicy.find({ assignedAgentId: requestedAgentId })
      .populate('policyProductId userId');
    
    console.log('Found policies for agent:', policies.length);
    res.json(policies);
  } catch (err) {
    console.error('Error fetching agent policies:', err);
    res.status(400).json({ error: err.message });
  }
});

// Unassign agent from a policy
app.put('/api/v1/agents/:agentId/unassign', authMiddleware, permit('admin'), async (req, res) => {
  try {
    const { policyId } = req.body;
    const policy = await UserPolicy.findById(policyId);
    if (!policy) return res.status(404).json({ message: 'Policy not found' });
    if (!policy.assignedAgentId || policy.assignedAgentId.toString() !== req.params.agentId) {
      return res.status(400).json({ message: 'Policy not assigned to this agent' });
    }
    policy.assignedAgentId = undefined;
    await policy.save();
    res.json({ message: 'Agent unassigned', policy });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Approve a policy (agent action)
app.put('/api/v1/agents/policies/:policyId/approve', authMiddleware, permit('agent'), async (req, res) => {
  try {
    const policy = await UserPolicy.findById(req.params.policyId).populate('userId policyProductId');
    if (!policy) return res.status(404).json({ message: 'Policy not found' });
    
    // Debug assignment check
    console.log('Policy assignment check:', {
      policyId: req.params.policyId,
      assignedAgentId: policy.assignedAgentId,
      assignedAgentIdString: policy.assignedAgentId?.toString(),
      currentUserId: req.user.id,
      userIdType: typeof req.user.id,
      assignedAgentIdType: typeof policy.assignedAgentId
    });
    
    // Check if the current agent is assigned to this policy
    if (policy.assignedAgentId?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not assigned to this policy' });
    }
    
    // Update policy status
    policy.status = 'APPROVED';
    await policy.save();
    
    // Create a claim record for the approval
    const claim = new Claim({
      userId: policy.userId._id || policy.userId,
      userPolicyId: policy._id,
      description: `Policy "${policy.policyProductId?.title || policy.policyProductId?.name}" approved by agent`,
      status: 'APPROVED',
      amountClaimed: policy.policyProductId?.premium || 0,
      incidentDate: new Date()
    });
    await claim.save();
    
    res.json({ message: 'Policy approved and claim created', policy, claim });
  } catch (err) {
    console.error('Error in approve policy:', err);
    res.status(400).json({ error: err.message });
  }
});

// Reject a policy (agent action)
app.put('/api/v1/agents/policies/:policyId/reject', authMiddleware, permit('agent'), async (req, res) => {
  try {
    const policy = await UserPolicy.findById(req.params.policyId).populate('userId policyProductId');
    if (!policy) return res.status(404).json({ message: 'Policy not found' });
    
    // Check if the current agent is assigned to this policy
    if (policy.assignedAgentId?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not assigned to this policy' });
    }
    
    // Update policy status
    policy.status = 'REJECTED';
    await policy.save();
    
    // Create a claim record for the rejection
    const claim = new Claim({
      userId: policy.userId._id || policy.userId,
      userPolicyId: policy._id,
      description: `Policy "${policy.policyProductId?.title || policy.policyProductId?.name}" rejected by agent`,
      status: 'REJECTED',
      amountClaimed: 0,
      incidentDate: new Date()
    });
    await claim.save();
    
    res.json({ message: 'Policy rejected and claim created', policy, claim });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ===== Payment Routes =====
app.post('/api/v1/payments/:policyId', authMiddleware, permit('customer'), async (req, res) => {
  const { policyId } = req.params;
  const policy = await UserPolicy.findById(policyId);
  if (!policy) return res.status(404).json({ message: 'Policy not found' });
  if (policy.userId.toString() !== req.user.id) return res.status(403).json({ message: 'Not your policy' });

  const payment = await Payment.create({
    userId: req.user.id,
    policyId,
    amount: 1000, // demo fixed, ideally product.premium
    status: 'SUCCESS'
  });

  res.status(201).json({ message: 'Payment recorded', payment });
});

app.get('/api/v1/payments/my', authMiddleware, permit('customer'), async (req, res) => {
  const payments = await Payment.find({ userId: req.user.id }).populate('policyId');
  res.json(payments);
});

app.get('/api/v1/payments', authMiddleware, permit('admin'), async (req, res) => {
  const payments = await Payment.find().populate('userId policyId');
  res.json(payments);
});

// ===== Admin User Policy Routes =====
app.get('/api/v1/admin/user-policies', authMiddleware, permit('admin'), async (req, res) => {
  try {
    const userPolicies = await UserPolicy.find().populate('userId policyProductId assignedAgentId');
    res.json(userPolicies);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/v1/admin/user-policies/:id', authMiddleware, permit('admin'), async (req, res) => {
  try {
    const userPolicy = await UserPolicy.findByIdAndDelete(req.params.id);
    if (!userPolicy) return res.status(404).json({ message: 'User policy not found' });
    res.json({ message: 'User policy deleted', userPolicy });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ===== Claim Routes =====
app.post('/api/v1/claims/:policyId', authMiddleware, permit('customer'), async (req, res) => {
  const { policyId } = req.params;
  const { description } = req.body;
  const policy = await UserPolicy.findById(policyId);
  if (!policy) return res.status(404).json({ message: 'Policy not found' });
  if (policy.userId.toString() !== req.user.id) return res.status(403).json({ message: 'Not your policy' });

  const claim = await Claim.create({ userId: req.user.id, policyId, description });
  res.status(201).json({ message: 'Claim created', claim });
});

app.get('/api/v1/claims/my', authMiddleware, permit('customer'), async (req, res) => {
  const claims = await Claim.find({ userId: req.user.id }).populate('policyId');
  res.json(claims);
});

app.get('/api/v1/claims', authMiddleware, permit('admin','agent'), async (req, res) => {
  const claims = await Claim.find().populate('userId policyId');
  res.json(claims);
});

app.put('/api/v1/claims/:id/approve', authMiddleware, permit('admin','agent'), async (req, res) => {
  const claim = await Claim.findById(req.params.id);
  if (!claim) return res.status(404).json({ message: 'Claim not found' });
  claim.status = 'APPROVED';
  claim.resolvedAt = new Date();
  await claim.save();
  res.json({ message: 'Claim approved', claim });
});

app.put('/api/v1/claims/:id/reject', authMiddleware, permit('admin','agent'), async (req, res) => {
  const claim = await Claim.findById(req.params.id);
  if (!claim) return res.status(404).json({ message: 'Claim not found' });
  claim.status = 'REJECTED';
  claim.resolvedAt = new Date();
  await claim.save();
  res.json({ message: 'Claim rejected', claim });
});

// ===== Seed an Admin =====
async function seedAdmin() {
  const existing = await User.findOne({ role: 'admin' });
  if (existing) return;
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash('pass123', salt);
  await User.create({ name: 'Admin Boss', email: 'admin@example.com', passwordHash: hash, role: 'admin' });
  console.log('✅ Seeded admin@example.com / pass123');
}
seedAdmin();

// ===== Health Check =====
app.get('/', (req, res) => {
  res.send('Insurance Capstone backend is running 🚀');
});

// Use route files
app.use('/api/v1/agents', agentRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/policies', policyRoutes);
app.use('/api/v1/claims', claimRoutes);
app.use('/api/v1/payments', paymentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
