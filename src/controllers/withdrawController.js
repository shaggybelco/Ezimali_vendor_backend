import { getVendorSummary, logVendorTransaction } from '../models/vendorTransaction.js';

// Withdraw Controller
export async function withdrawController(req, res) {
  const { amount, accountNumber, accountHolder, bankName, branchCode } = req.body;
  const vendorId = req.vendor?.id || req.body.vendor_id;
  if (!vendorId) return res.status(401).json({ success: false, error: 'Unauthorized: No vendor' });
  if (!amount || isNaN(amount) || amount <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid withdrawal amount' });
  }
  if (!accountNumber || !accountHolder || !bankName || !branchCode) {
    return res.status(400).json({ success: false, error: 'All bank details are required' });
  }
  try {
    // Get current balance
    const summary = await getVendorSummary(vendorId);
    const current_balance = Number(summary.current_balance || 0);
    if (amount > current_balance) {
      return res.status(400).json({ success: false, error: 'Insufficient balance' });
    }
    // Deduct amount
    const balance_after = current_balance - amount;
    await logVendorTransaction({
      vendor_id: vendorId,
      type: 'withdrawal',
      amount,
      balance_after,
      code_id: null,
      description: `Withdrawal to bank: ${bankName}, Acc: ${accountNumber}, Holder: ${accountHolder}, Branch: ${branchCode}`
    });
    // Here, you would integrate with a payment API to actually transfer funds
    res.status(200).json({ success: true, msg: 'Withdrawal successful', balance_after });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// Get Latest Balance Controller
export async function getLatestBalanceController(req, res) {
  const vendorId = req.vendor?.id || req.body.vendor_id;
  if (!vendorId) return res.status(401).json({ success: false, error: 'Unauthorized: No vendor' });
  try {
    const summary = await getVendorSummary(vendorId);
    res.status(200).json({ success: true, balance: summary.current_balance });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}
