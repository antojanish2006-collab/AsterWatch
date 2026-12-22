const nasaService = require("../services/nasaService");

// Remove NASA API keys from URLs
const sanitizeNASAResponse = (data) => {
    if (Array.isArray(data)) {
        return data.map(sanitizeNASAResponse);
    }

    if (data && typeof data === "object") {
        const sanitized = {};

        for (const key in data) {
            sanitized[key] = sanitizeNASAResponse(data[key]);
        }

        return sanitized;
    }

    if (typeof data === "string") {
        try {
            const url = new URL(data);

            if (url.searchParams.has("api_key")) {
                url.searchParams.delete("api_key");
                return url.toString();
            }
        } catch {
            return data;
        }
    }

    return data;
};

// Get default seven-day date range
const getDateRange = () => {
    const start = new Date();

    const end = new Date();
    end.setUTCDate(end.getUTCDate() + 6);

    return {
        startDate: start.toISOString().split("T")[0],
        endDate: end.toISOString().split("T")[0]
    };
};

// Fetch asteroid feed
const fetchAsteroids = async (req) => {
    const defaults = getDateRange();

    const startDate = req.query.start_date || defaults.startDate;
    const endDate = req.query.end_date || defaults.endDate;

    const pattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!pattern.test(startDate) || !pattern.test(endDate)) {
        throw new Error("Dates must use YYYY-MM-DD format.");
    }

    const start = Date.parse(`${startDate}T00:00:00Z`);
    const end = Date.parse(`${endDate}T00:00:00Z`);

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start > end ||
        (end - start) / 86400000 > 6
    ) {
        throw new Error("Invalid date range. Maximum range is seven days.");
    }

    const response = await nasaService.getAsteroidFeed(
        startDate,
        endDate
    );

    return Object.values(
        response.near_earth_objects || {}
    ).flat();
};

// Normalize asteroid information
const normalizeAsteroid = (asteroid) => {
    const approach = asteroid.close_approach_data?.[0] || {};

    return {
        id: asteroid.id,
        name: asteroid.name,
        nasaId: asteroid.neo_reference_id,

        hazardous: asteroid.is_potentially_hazardous_asteroid,

        diameter: {
            min: asteroid.estimated_diameter?.kilometers?.estimated_diameter_min,
            max: asteroid.estimated_diameter?.kilometers?.estimated_diameter_max
        },

        velocity: Number(
            approach.relative_velocity?.kilometers_per_hour || 0
        ),

        missDistance: Number(
            approach.miss_distance?.kilometers || 0
        ),

        approachDate: approach.close_approach_date,

        orbitingBody: approach.orbiting_body,

        nasaUrl: asteroid.nasa_jpl_url
    };
};

// GET ASTEROID FEED
const getAsteroids = async (req, res) => {
    try {
        const asteroids = await fetchAsteroids(req);

        res.status(200).json({
            success: true,
            total: asteroids.length,
            data: sanitizeNASAResponse(asteroids)
        });

    } catch (error) {
        console.error("Asteroid Feed Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET INDIVIDUAL ASTEROID
const getAsteroidDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid asteroid ID."
            });
        }

        const asteroid = await nasaService.getAsteroidById(id);

        res.status(200).json({
            success: true,
            data: sanitizeNASAResponse(asteroid)
        });

    } catch (error) {
        console.error("Asteroid Details Error:", error.message);

        res.status(error.response?.status || 500).json({
            success: false,
            message: "Unable to retrieve asteroid details.",
            error: error.response?.data?.error_message || error.message
        });
    }
};

// GET NEARBY ASTEROIDS
const getNearbyAsteroids = async (req, res) => {
    try {
        const threshold = Number(req.query.distance || 5000000);

        if (!Number.isFinite(threshold) || threshold <= 0) {
            return res.status(400).json({
                success: false,
                message: "Distance must be a positive number."
            });
        }

        const asteroids = await fetchAsteroids(req);

        const nearby = asteroids
            .map(normalizeAsteroid)
            .filter(asteroid =>
                asteroid.missDistance > 0 &&
                asteroid.missDistance <= threshold
            )
            .sort((a, b) =>
                a.missDistance - b.missDistance
            );

        res.status(200).json({
            success: true,
            thresholdKm: threshold,
            total: nearby.length,
            data: nearby
        });

    } catch (error) {
        console.error("Nearby Asteroids Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ASTEROID STATISTICS
const getAsteroidStats = async (req, res) => {
    try {
        const asteroids = await fetchAsteroids(req);

        const normalized = asteroids.map(normalizeAsteroid);

        const hazardous = normalized.filter(
            asteroid => asteroid.hazardous
        );

        const velocities = normalized
            .map(asteroid => asteroid.velocity)
            .filter(velocity => velocity > 0);

        const averageVelocity = velocities.length
            ? velocities.reduce((sum, value) => sum + value, 0) / velocities.length
            : 0;

        const largestAsteroid = normalized.reduce(
            (largest, current) =>
                (current.diameter.max || 0) >
                    (largest?.diameter.max || 0)
                    ? current
                    : largest,
            null
        );

        const closestAsteroid = normalized
            .filter(asteroid => asteroid.missDistance > 0)
            .sort((a, b) =>
                a.missDistance - b.missDistance
            )[0] || null;

        res.status(200).json({
            success: true,

            statistics: {
                totalAsteroids: normalized.length,

                hazardousAsteroids: hazardous.length,

                nonHazardousAsteroids:
                    normalized.length - hazardous.length,

                averageVelocityKmPerHour:
                    Number(averageVelocity.toFixed(2)),

                largestAsteroid,

                closestApproachingAsteroid: closestAsteroid
            }
        });

    } catch (error) {
        console.error("Asteroid Statistics Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAsteroids,
    getAsteroidDetails,
    getNearbyAsteroids,
    getAsteroidStats
};