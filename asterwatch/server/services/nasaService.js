const axios = require("axios");

const NASA_BASE_URL = "https://api.nasa.gov/neo/rest/v1";

const cache = new Map();

const CACHE_DURATION = 5 * 60 * 1000;

const getCachedData = (key) => {
    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.data;
    }

    return null;
};

const setCachedData = (key, data) => {
    cache.set(key, {
        data,
        timestamp: Date.now()
    });
};

// Fetch asteroid feed
const getAsteroidFeed = async (startDate, endDate) => {

    const cacheKey = `feed-${startDate}-${endDate}`;

    const cached = getCachedData(cacheKey);

    if (cached) return cached;

    const response = await axios.get(
        `${NASA_BASE_URL}/feed`,
        {
            params: {
                start_date: startDate,
                end_date: endDate,
                api_key: process.env.NASA_API_KEY
            },
            timeout: 15000
        }
    );

    setCachedData(cacheKey, response.data);

    return response.data;
};

// Fetch individual asteroid
const getAsteroidById = async (id) => {

    const cacheKey = `asteroid-${id}`;

    const cached = getCachedData(cacheKey);

    if (cached) return cached;

    const response = await axios.get(
        `${NASA_BASE_URL}/neo/${id}`,
        {
            params: {
                api_key: process.env.NASA_API_KEY
            },
            timeout: 15000
        }
    );

    setCachedData(cacheKey, response.data);

    return response.data;
};

module.exports = {
    getAsteroidFeed,
    getAsteroidById
};