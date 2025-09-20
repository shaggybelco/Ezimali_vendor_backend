import { userDB } from '../../db.js';

// Find vendor by phone number
export async function findVendorByNumber(phonenumber) {
  const result = await userDB`SELECT * FROM vendors WHERE phonenumber = ${phonenumber} LIMIT 1`;
  return result[0] || null;
}

// Create a new vendor
export async function createVendor({ name, phonenumber, password }) {
  const result = await userDB`
    INSERT INTO vendors (name, phonenumber, password)
    VALUES (${name}, ${phonenumber}, ${password})
    RETURNING *
  `;
  return result[0];
}
