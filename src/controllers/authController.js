import { findVendorByNumber, createVendor } from '../models/vendor.js';
import jwt from 'jsonwebtoken';
const bcrypt = await import('bcrypt');

export async function registerVendor(req, res) {
  const { name, cellphone, password } = req.body;
  try {
    const existing = await findVendorByNumber(cellphone);
    if (existing) return res.status(400).json({ msg: 'Vendor already exists' });
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const vendor = await createVendor({ name, phonenumber: cellphone, password: hashedPassword });
    // Generate JWT token
    const token = jwt.sign({
      id: vendor.id,
      name: vendor.name,
      cellphone: vendor.phonenumber
    }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({
      success: true,
      msg: 'Vendor registered successfully',
      vendor: {
        id: vendor.id,
        name: vendor.name,
        phonenumber: vendor.phonenumber
      },
      token
    });
  } catch (err) {
    res.status(500).json({success: false, error: 'Server error', error: err.message });
  }
}

export async function loginVendor(req, res) {
  const { cellphone, password } = req.body;
  try {
    const vendor = await findVendorByNumber(cellphone);
    if (!vendor) return res.status(400).json({success: false, error: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) return res.status(400).json({success: false, error: 'Invalid credentials' });
    const token = jwt.sign({
      id: vendor.id,
      name: vendor.name,
      cellphone: vendor.phonenumber
    }, process.env.JWT_SECRET, { expiresIn: '1d' });
    
    res.json({
      success: true,
      msg: 'Vendor logged in successfully',
      token,
      vendor: {
        id: vendor.id,
        name: vendor.name,
        cellphone: vendor.phonenumber
      }
    });
  } catch (err) {
    res.status(500).json({success: false, error: 'Server error', error: err.message });
  }
}
