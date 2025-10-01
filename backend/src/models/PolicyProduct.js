import mongoose from 'mongoose';
const policyProductSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  premium: { type: Number, default: 0 },
  termMonths: { type: Number, default: 12 },
  minSumInsured: { type: Number, default: 0 }
}, { timestamps: true });
const PolicyProduct = mongoose.model('PolicyProduct', policyProductSchema);
export default PolicyProduct;
