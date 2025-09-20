import express from "express";
import { claimVoucherController } from "../controllers/claimVoucherController.js";
import { getVendorClaimedCodesController } from "../controllers/getVendorClaimedCodesController.js";
import { withdrawController, getLatestBalanceController } from "../controllers/withdrawController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// POST /claim-voucher
router.post("/claim-voucher", verifyToken, claimVoucherController);

// GET /vendor-claimed-codes
router.get("/vendor-claimed-codes", verifyToken, getVendorClaimedCodesController);

// POST /withdraw
router.post("/withdraw", verifyToken, withdrawController);

// GET /latest-balance
router.get("/latest-balance", verifyToken, getLatestBalanceController);

export default router;
