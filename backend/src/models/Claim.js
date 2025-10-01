import mongoose from 'mongoose';
const claimSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userPolicyId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPolicy', required: true },
  incidentDate: { type: Date, required: true },
  description: { type: String },
  amountClaimed: { type: Number, default: 0 },
  status: { type: String, enum: ['PENDING','APPROVED','REJECTED'], default: 'PENDING' },
  decisionNotes: { type: String },
  decidedByAgentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
const Claim = mongoose.model('Claim', claimSchema);
export default Claim;
