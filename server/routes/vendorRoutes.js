import express from "express";
import { createVendor, getVendors } from "../controllers/vendorController.js";
import { authorize, ownsResource } from "../middleware/rbac.js";

const router = express.Router();

// Create vendor - only Admin and Manager can create
router.post("/", authorize("vendor:create"), createVendor);

// Get all vendors - only Admin, Manager, and Viewer can list
router.get("/", authorize("vendor:list"), getVendors);

export default router;
