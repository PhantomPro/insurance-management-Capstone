import mongoose from 'mongoose';
const userPolicySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  policyProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'PolicyProduct', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  premiumPaid: { type: Number, default: 0 },
  status: { type: String, enum: ['ACTIVE','CANCELLED','EXPIRED','APPROVED','REJECTED'], default: 'ACTIVE' },
  assignedAgentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedAt: { type: Date },
  nominee: { name: String, relation: String }
}, { timestamps: true });
const UserPolicy = mongoose.model('UserPolicy', userPolicySchema);
export default UserPolicy;
