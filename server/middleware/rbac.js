/**
 * RBAC (Role-Based Access Control) Middleware
 * Defines permissions for different roles across different resources
 */

// Role-to-Permissions mapping
const rolePermissions = {
    Admin: {
        // Vendor operations
        "vendor:create": true,
        "vendor:read": true,
        "vendor:update": true,
        "vendor:delete": true,
        "vendor:list": true,

        // Employee operations
        "employee:create": true,
        "employee:read": true,
        "employee:update": true,
        "employee:delete": true,
        "employee:list": true,

        // Billing operations
        "billing:create": true,
        "billing:read": true,
        "billing:update": true,
        "billing:delete": true,
        "billing:list": true,

        // Module operations (BCP, Risk Assessment, Internal Audit, etc.)
        "module:create": true,
        "module:read": true,
        "module:update": true,
        "module:delete": true,
        "module:list": true,

        // System operations
        "system:manage": true,
    },

    Manager: {
        // Vendor operations - can read and update their vendor
        "vendor:create": false,
        "vendor:read": true,
        "vendor:update": true,
        "vendor:delete": false,
        "vendor:list": true,

        // Employee operations - full access
        "employee:create": true,
        "employee:read": true,
        "employee:update": true,
        "employee:delete": true,
        "employee:list": true,

        // Billing operations - can read and update
        "billing:create": false,
        "billing:read": true,
        "billing:update": true,
        "billing:delete": false,
        "billing:list": true,

        // Module operations - full access
        "module:create": true,
        "module:read": true,
        "module:update": true,
        "module:delete": true,
        "module:list": true,

        // System operations
        "system:manage": false,
    },

    Staff: {
        // Vendor operations - read only
        "vendor:create": false,
        "vendor:read": true,
        "vendor:update": false,
        "vendor:delete": false,
        "vendor:list": true,

        // Employee operations - read and update own info
        "employee:create": false,
        "employee:read": true,
        "employee:update": true,
        "employee:delete": false,
        "employee:list": false,

        // Billing operations - read only
        "billing:create": false,
        "billing:read": true,
        "billing:update": false,
        "billing:delete": false,
        "billing:list": false,

        // Module operations - read only
        "module:create": false,
        "module:read": true,
        "module:update": false,
        "module:delete": false,
        "module:list": true,

        // System operations
        "system:manage": false,
    },

    Viewer: {
        // Vendor operations - read only
        "vendor:create": false,
        "vendor:read": true,
        "vendor:update": false,
        "vendor:delete": false,
        "vendor:list": true,

        // Employee operations - read only
        "employee:create": false,
        "employee:read": true,
        "employee:update": false,
        "employee:delete": false,
        "employee:list": true,

        // Billing operations - read only
        "billing:create": false,
        "billing:read": true,
        "billing:update": false,
        "billing:delete": false,
        "billing:list": true,

        // Module operations - read only
        "module:create": false,
        "module:read": true,
        "module:update": false,
        "module:delete": false,
        "module:list": true,

        // System operations
        "system:manage": false,
    },
};

/**
 * Middleware factory for checking specific permissions
 * Usage: authorize('vendor:create')
 */
export const authorize = (requiredPermission) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message:
                        "User not authenticated. Run authenticate middleware first.",
                });
            }

            const userRole = req.user.role;
            const permissions = rolePermissions[userRole];

            if (!permissions) {
                return res.status(403).json({
                    success: false,
                    message: `Unknown role: ${userRole}`,
                });
            }

            if (!permissions[requiredPermission]) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. ${userRole} role does not have permission for ${requiredPermission}`,
                    requiredPermission,
                    userRole,
                });
            }

            next();
        } catch (err) {
            res.status(500).json({
                success: false,
                message: "Authorization middleware error",
                error: err.message,
            });
        }
    };
};

/**
 * Middleware to check if user owns the resource
 * Useful for restricting access to user's own data
 * Usage: ownsResource('vendorId') - checks if req.params.vendorId matches req.user.vendorId
 */
export const ownsResource = (paramName) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "User not authenticated",
                });
            }

            const resourceId = req.params[paramName];
            const userVendorId = req.user.vendorId;

            // Admins can access any resource
            if (req.user.role === "Admin") {
                return next();
            }

            // For other roles, check ownership
            if (!userVendorId || userVendorId !== resourceId) {
                return res.status(403).json({
                    success: false,
                    message:
                        "Access denied. You can only access your own resources.",
                    resourceId,
                    userVendorId,
                });
            }

            next();
        } catch (err) {
            res.status(500).json({
                success: false,
                message: "Ownership check middleware error",
                error: err.message,
            });
        }
    };
};

/**
 * Get all permissions for a role
 */
export const getPermissions = (role) => {
    return rolePermissions[role] || {};
};

/**
 * Get all available roles
 */
export const getAllRoles = () => {
    return Object.keys(rolePermissions);
};

/**
 * Check if a role has permission
 */
export const hasPermission = (role, permission) => {
    const permissions = rolePermissions[role];
    return permissions ? permissions[permission] : false;
};
