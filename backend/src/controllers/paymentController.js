import * as paymentService from '../services/paymentService.js';

export async function record(req, res, next) {
  try {
    const { userPolicyId, amount, method, reference } = req.body;
    if (!userPolicyId || !amount) {
      return res.status(400).json({ message: "userPolicyId and amount are required" });
    }

    const p = await paymentService.recordPayment(req.user.id, { userPolicyId, amount, method, reference });
    res.status(201).json({ message: "Payment recorded", payment: p });
  } catch (e) {
    next(e);
  }
}

export async function myPayments(req, res, next) {
  try {
    const list = await paymentService.listPaymentsForUser(req.user.id);
    res.json({ payments: list });
  } catch (e) {
    next(e);
  }
}

export async function allPayments(req, res, next) {
  try {
    const list = await paymentService.listAllPayments();
    res.json({ payments: list });
  } catch (e) {
    next(e);
  }
}
