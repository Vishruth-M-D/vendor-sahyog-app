/**
 * Authentication Middleware
 * Verifies user identity and extracts user information from request
 */

export const authenticate = (req, res, next) => {
    try {
        // Extract user info from request headers or session
        // In a real application, you would verify a JWT token here
        const userId = req.headers["x-user-id"];
        const userRole = req.headers["x-user-role"];
        const vendorId = req.headers["x-vendor-id"];

        if (!userId || !userRole) {
            return res.status(401).json({
                success: false,
                message:
                    "Authentication required. Please provide x-user-id and x-user-role headers.",
            });
        }

        // Validate role
        const validRoles = ["Admin", "Manager", "Staff", "Viewer"];
        if (!validRoles.includes(userRole)) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid role. Must be one of: Admin, Manager, Staff, Viewer",
            });
        }

        // Attach user info to request object
        req.user = {
            id: userId,
            role: userRole,
            vendorId: vendorId || null,
        };

        next();
    } catch (err) {
        res.status(500).json({
            success: false,
            message: "Authentication middleware error",
            error: err.message,
        });
    }
};
