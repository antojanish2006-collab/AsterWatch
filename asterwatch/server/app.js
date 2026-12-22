const express = require("express");
const cors = require("cors");

const app = express();

const asteroidRoutes = require("./routes/asteroidRoutes");

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// Root route
app.get("/", (req, res) => {
    res.send("Welcome to AsterWatch Backend API!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AsterWatch API is running successfully!",
        service: "AsterWatch Backend"
    });
});

// Asteroid routes
app.use("/api/asteroids", asteroidRoutes);

module.exports = app;