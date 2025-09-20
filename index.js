import express from "express";
import claimVoucherRoutes from "./src/routes/claimVoucher.js";
import authRoutes from "./src/routes/auth.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

// Register the claim voucher route
app.use("/api", authRoutes);
app.use("/api", claimVoucherRoutes);


const PORT = process.env.PORT || 3000;

// Ensure tables exist before starting the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});