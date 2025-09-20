
import { getVendorClaimedCodes } from '../models/vendorTransaction.js';

export async function getVendorClaimedCodesController(req, res) {
  const vendorId = req.vendor?.id || req.query.vendor_id;
  if (!vendorId) return res.status(401).json({ success: false, msg: 'Unauthorized: No vendor' });
  try {
    const claimed = await getVendorClaimedCodes(vendorId);
    res.json({ success: true, codes: claimed });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}
