const express = require("express");

const router = express.Router();

const {
    getAsteroids,
    getAsteroidDetails,
    getNearbyAsteroids,
    getAsteroidStats
} = require("../controllers/asteroidController");

// Asteroid feed
router.get("/feed", getAsteroids);

// Nearby asteroids
router.get("/nearby", getNearbyAsteroids);

// Asteroid statistics
router.get("/stats", getAsteroidStats);

// Individual asteroid details
router.get("/:id", getAsteroidDetails);

module.exports = router;