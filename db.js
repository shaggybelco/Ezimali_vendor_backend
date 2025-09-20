import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config();

const vendorDB = neon(process.env.NEON_VENDOR_DATABASE_URL);
const userDB = neon(process.env.NEON_USER_DATABASE_URL);

export { vendorDB, userDB };