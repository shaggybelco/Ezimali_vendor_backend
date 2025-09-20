// src/models/vendorTransaction.js
import { userDB } from '../../db.js';

// Log a vendor transaction (claim, airtime, withdrawal)
export async function logVendorTransaction({ vendor_id, type, amount, balance_after, code_id = null, description = null }) {
  const result = await userDB`
    INSERT INTO vendor_transactions (vendor_id, type, amount, balance_after, code_id, description)
    VALUES (${vendor_id}, ${type}, ${amount}, ${balance_after}, ${code_id}, ${description})
    RETURNING *
  `;
  return result[0];
}

// Get vendor's transaction history
export async function getVendorTransactions(vendor_id) {
  return await userDB`SELECT * FROM vendor_transactions WHERE vendor_id = ${vendor_id} ORDER BY created_at DESC`;
}

// Get vendor's total claimed, withdrawn, and current balance
export async function getVendorSummary(vendor_id) {
  const claims = await userDB`SELECT SUM(amount) AS total_claimed FROM vendor_transactions WHERE vendor_id = ${vendor_id} AND type = 'claim'`;
  const withdrawals = await userDB`SELECT SUM(amount) AS total_withdrawn FROM vendor_transactions WHERE vendor_id = ${vendor_id} AND type = 'withdrawal'`;
  const last = await userDB`SELECT balance_after FROM vendor_transactions WHERE vendor_id = ${vendor_id} ORDER BY created_at DESC LIMIT 1`;
  return {
    total_claimed: claims[0]?.total_claimed || 0,
    total_withdrawn: withdrawals[0]?.total_withdrawn || 0,
    current_balance: last[0]?.balance_after || 0
  };
}

// Get codes and amounts claimed by vendor
export async function getVendorClaimedCodes(vendor_id) {
  // Step 1: Get claimed transactions from userDB
  const transactions = await userDB`
    SELECT amount, code_id, created_at
    FROM vendor_transactions
    WHERE vendor_id = ${vendor_id} AND type = 'claim'
    ORDER BY created_at DESC
  `;

  if (!transactions.length) return [];

  // Step 2: Get code details from userDB for all code_ids
  const codeIds = transactions.map(tx => tx.code_id).filter(Boolean);
  if (!codeIds.length) return transactions.map(tx => ({ ...tx, code: null }));

  // Use the ANY operator for efficient lookup
  const codes = await userDB`
    SELECT id, code FROM code_requests WHERE id = ANY(${codeIds})
  `;
  const codeMap = Object.fromEntries(codes.map(c => [c.id, c.code]));

  // Step 3: Merge and return
  return transactions.map(tx => ({
    amount: tx.amount,
    code: codeMap[tx.code_id] || null,
    code_id: tx.code_id,
    created_at: tx.created_at,
  }));
}
