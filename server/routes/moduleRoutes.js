/**
 * Modules Routes (BCP, Risk Assessment, Internal Audit, etc.) with RBAC
 */
import express from "express";
import { authorize } from "../middleware/rbac.js";

const router = express.Router();

/**
 * Create module record - Only Admin and Manager can create
 * POST /api/modules
 */
router.post("/", authorize("module:create"), (req, res) => {
    try {
        res.status(201).json({
            success: true,
            message: "Module record created successfully",
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Get all module records
 * GET /api/modules
 */
router.get("/", authorize("module:list"), (req, res) => {
    try {
        res.json({
            success: true,
            message: "Module records retrieved successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Get module record by ID
 * GET /api/modules/:id
 */
router.get("/:id", authorize("module:read"), (req, res) => {
    try {
        res.json({
            success: true,
            message: "Module record retrieved successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Update module record - Only Admin and Manager can update
 * PUT /api/modules/:id
 */
router.put("/:id", authorize("module:update"), (req, res) => {
    try {
        res.json({
            success: true,
            message: "Module record updated successfully",
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Delete module record - Only Admin can delete
 * DELETE /api/modules/:id
 */
router.delete("/:id", authorize("module:delete"), (req, res) => {
    try {
        res.json({
            success: true,
            message: "Module record deleted successfully",
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

export default router;
