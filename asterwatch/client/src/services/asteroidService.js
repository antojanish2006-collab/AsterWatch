import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
});

// Get Asteroid Feed
export const getAsteroids = async () => {
    const response = await API.get("/asteroids/feed");
    return response.data;
};

// Get Individual Asteroid
export const getAsteroidDetails = async (id) => {
    const response = await API.get(`/asteroids/${id}`);
    return response.data;
};

// Get Nearby Asteroids
export const getNearbyAsteroids = async (distance = 5000000) => {
    const response = await API.get("/asteroids/nearby", {
        params: { distance }
    });

    return response.data;
};

// Get Asteroid Statistics
export const getAsteroidStats = async () => {
    const response = await API.get("/asteroids/stats");
    return response.data;
};

// Check Backend Connection
export const checkBackend = async () => {
    const response = await API.get("/health");
    return response.data;
};

export default API;