import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth.js";

const router = express.Router();

// Mount better-auth handler using the official Node.js helper
// This properly handles cookies and headers
router.all("/*", toNodeHandler(auth));

export default router;
