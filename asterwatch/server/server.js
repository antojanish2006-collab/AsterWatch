const express = require("express");
const cors = require("cors");
require("dotenv").config();

const asteroidRoutes = require("./routes/asteroidRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// CORS Configuration
app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ],
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AsterWatch API is running successfully!",
        service: "AsterWatch Backend"
    });
});

// Root Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to AsterWatch API",
        version: "1.0.0"
    });
});

// Asteroid Routes
app.use("/api/asteroids", asteroidRoutes);

// Invalid Route Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    res.status(err.status || 500).json({
        success: false,
        message: "Internal server error"
    });
});

// Start Server
app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("       ASTERWATCH BACKEND");
    console.log("------------------------------------");
    console.log(`Server running on port ${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
    console.log(`Asteroids: http://localhost:${PORT}/api/asteroids/feed`);
    console.log("------------------------------------");
});