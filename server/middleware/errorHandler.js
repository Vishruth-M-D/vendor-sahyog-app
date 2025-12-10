/**
 * Error Handler Middleware
 * Centralized error handling for all routes
 */

export const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);

    const status = err.status || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({
        success: false,
        message,
        error: process.env.NODE_ENV === "development" ? err : {},
    });
};

/**
 * 404 Not Found Middleware
 */
export const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
        path: req.path,
        method: req.method,
    });
};
