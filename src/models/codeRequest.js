// src/models/codeRequest.js

import { userDB } from "../../db.js";

// Find code request by code and pin
export async function findCodeRequestByCodeAndPin(code, pin) {
  const result = await userDB`SELECT * FROM code_requests WHERE code = ${code} AND pin = ${pin} LIMIT 1`;
  return result[0] || null;
}

// Mark code as retrieved and associate with vendor
export async function claimVoucher({ code, pin, vendor_id }) {
  const result = await userDB`
    UPDATE code_requests
    SET retrieved = TRUE, vendor_id = ${vendor_id}
    WHERE code = ${code} AND pin = ${pin} AND retrieved = FALSE
    RETURNING *
  `;
  return result[0] || null;
}
