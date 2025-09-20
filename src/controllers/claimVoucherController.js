import { findCodeRequestByCodeAndPin, claimVoucher } from '../models/codeRequest.js';
import { logVendorTransaction, getVendorSummary } from '../models/vendorTransaction.js';

export async function claimVoucherController(req, res) {
  const { code, pin } = req.body;
  const vendorId = req.vendor?.id || req.body.vendor_id; // expects vendor info from auth middleware or body
  if (!vendorId) return res.status(401).json({ success: false, error: 'Unauthorized: No vendor' });
  try {
    const codeRequest = await findCodeRequestByCodeAndPin(code, pin);
    if (!codeRequest) return res.status(404).json({ success: false, error: 'Invalid code or pin' });
    if (codeRequest.retrieved) return res.status(400).json({ success: false, error: 'Code already claimed' });
    const claimed = await claimVoucher({ code, pin, vendor_id: vendorId });
    if (!claimed) return res.status(400).json({ success: false, error: 'Failed to claim voucher' });
    // Log the transaction after successful claim
    // Get the claimed amount and code_id
    const amount = claimed.amount;
    const code_id = claimed.id;
    // Get the vendor's current balance before this claim
    const summary = await getVendorSummary(vendorId);
    const balance_before = summary.current_balance || 0;
    const balance_after = Number(balance_before) + Number(amount);
    await logVendorTransaction({
      vendor_id: vendorId,
      type: 'claim',
      amount,
      balance_after,
      code_id,
      description: `Voucher claimed for code ${code}`
    });
    res.status(200).json({success: true, msg: 'Voucher claimed successfully', claimed });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}
