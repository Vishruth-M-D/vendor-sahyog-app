/**
 * Employee Routes with RBAC
 */
import express from "express";
import { authorize, ownsResource } from "../middleware/rbac.js";

const router = express.Router();

/**
 * Create Employee - Only Admin and Manager can create
 * POST /api/employees
 */
router.post("/", authorize("employee:create"), (req, res) => {
    try {
        // Controller logic would go here
        res.status(201).json({
            success: true,
            message: "Employee created successfully",
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Get all employees - Admin and Manager can list all, Staff and Viewer can only see themselves
 * GET /api/employees
 */
router.get("/", authorize("employee:list"), (req, res) => {
    try {
        // For Staff and Viewer roles, filter by their own employee ID
        if (req.user.role === "Staff" || req.user.role === "Viewer") {
            // Return only current user's employee info
        }

        res.json({
            success: true,
            message: "Employees retrieved successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Get single employee - Users can view their own info, Admin/Manager can view all
 * GET /api/employees/:id
 */
router.get("/:id", authorize("employee:read"), (req, res) => {
    try {
        // Check if user owns this resource (unless they're Admin)
        if (req.user.role !== "Admin" && req.user.id !== req.params.id) {
            return res.status(403).json({
                success: false,
                message:
                    "Access denied. You can only view your own employee information.",
            });
        }

        res.json({
            success: true,
            message: "Employee retrieved successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Update employee - Manager can update all, Staff can update themselves
 * PUT /api/employees/:id
 */
router.put("/:id", authorize("employee:update"), (req, res) => {
    try {
        // Staff can only update themselves
        if (req.user.role === "Staff" && req.user.id !== req.params.id) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own information.",
            });
        }

        res.json({
            success: true,
            message: "Employee updated successfully",
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

/**
 * Delete employee - Only Admin can delete
 * DELETE /api/employees/:id
 */
router.delete("/:id", authorize("employee:delete"), (req, res) => {
    try {
        res.json({
            success: true,
            message: "Employee deleted successfully",
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

export default router;
