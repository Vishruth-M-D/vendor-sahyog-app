// server/app.js
import express from "express";
import dotenv from "dotenv";
import dbConnect from "./config/dbConnect.js";

// middleware imports
import { authenticate } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

// route imports
import vendorRoutes from "./routes/vendorRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import moduleRoutes from "./routes/moduleRoutes.js";

dotenv.config();
const app = express();

// Middleware
app.use(express.json());

// Connect DB
dbConnect();

// Apply authentication middleware to all routes except public routes
app.use((req, res, next) => {
    // Public routes that don't require authentication
    const publicRoutes = ["/"];

    if (publicRoutes.includes(req.path)) {
        return next();
    }

    // Apply authentication to all other routes
    authenticate(req, res, next);
});

// Routes
app.use("/api/vendors", vendorRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/modules", moduleRoutes);

// Base route (public)
app.get("/", (req, res) => {
    res.json({ message: "Vendor Sahyog Backend Running" });
});

// 404 handler
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
