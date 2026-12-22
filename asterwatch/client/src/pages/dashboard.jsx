import React, { useEffect, useState } from "react";
import {
    Orbit,
    ShieldAlert,
    Activity,
    Ruler,
    RefreshCw,
    ArrowUpRight
} from "lucide-react";

import {
    getAsteroidStats,
    getAsteroids
} from "../services/asteroidService";

const Dashboard = () => {

    const [stats, setStats] = useState(null);
    const [asteroids, setAsteroids] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async () => {

        try {

            setLoading(true);
            setError("");

            const [statsResponse, feedResponse] = await Promise.all([
                getAsteroidStats(),
                getAsteroids()
            ]);

            setStats(statsResponse.statistics);
            setAsteroids(feedResponse.data || []);

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to load NASA asteroid information."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const cards = stats ? [
        {
            title: "Total Asteroids",
            value: stats.totalAsteroids,
            icon: Orbit,
            description: "Tracked in selected period"
        },
        {
            title: "Potentially Hazardous",
            value: stats.hazardousAsteroids,
            icon: ShieldAlert,
            description: "NASA hazardous classification"
        },
        {
            title: "Average Velocity",
            value: `${stats.averageVelocityKmPerHour.toLocaleString("en-IN")} km/h`,
            icon: Activity,
            description: "Average relative velocity"
        },
        {
            title: "Largest Asteroid",
            value: stats.largestAsteroid?.name || "N/A",
            icon: Ruler,
            description: stats.largestAsteroid
                ? `${stats.largestAsteroid.diameter.max.toFixed(3)} km maximum diameter`
                : "No information available"
        }
    ] : [];

    return (

        <div className="dashboard-page">

            <div className="welcome-section">

                <div>
                    <span className="eyebrow">
                        <span className="live-dot"></span>
                        NASA LIVE DATA
                    </span>

                    <h1>Cosmic Overview</h1>

                    <p>
                        Monitor near-earth objects and stay informed
                        about upcoming asteroid approaches.
                    </p>
                </div>

                <button
                    className="refresh-button"
                    onClick={loadDashboard}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh Data
                </button>

            </div>

            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={loadDashboard}>Retry</button>
                </div>
            )}

            {loading ? (

                <div className="loading-state">
                    <div className="spinner-border text-info"></div>
                    <p>Retrieving NASA asteroid information...</p>
                </div>

            ) : stats && (

                <>

                    <div className="stats-grid">

                        {cards.map((card, index) => {

                            const Icon = card.icon;

                            return (

                                <div className="stat-card" key={index}>

                                    <div className="stat-card-top">

                                        <div className="stat-icon">
                                            <Icon size={22} />
                                        </div>

                                        <ArrowUpRight size={18} />

                                    </div>

                                    <p>{card.title}</p>

                                    <h2>{card.value}</h2>

                                    <span>{card.description}</span>

                                </div>

                            );

                        })}

                    </div>

                    <div className="dashboard-grid">

                        <div className="dashboard-panel">

                            <div className="panel-heading">
                                <div>
                                    <h3>Closest Approaching Asteroid</h3>
                                    <p>Based on current NASA feed data</p>
                                </div>

                                <ShieldAlert size={21} />
                            </div>

                            {stats.closestApproachingAsteroid ? (

                                <div className="closest-asteroid">

                                    <h2>
                                        {stats.closestApproachingAsteroid.name}
                                    </h2>

                                    <div className="asteroid-details-grid">

                                        <div>
                                            <span>Miss Distance</span>
                                            <strong>
                                                {stats.closestApproachingAsteroid.missDistance.toLocaleString("en-IN", {
                                                    maximumFractionDigits: 0
                                                })} km
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Velocity</span>
                                            <strong>
                                                {stats.closestApproachingAsteroid.velocity.toLocaleString("en-IN", {
                                                    maximumFractionDigits: 0
                                                })} km/h
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Approach Date</span>
                                            <strong>
                                                {stats.closestApproachingAsteroid.approachDate}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>NASA Classification</span>
                                            <strong>
                                                {stats.closestApproachingAsteroid.hazardous
                                                    ? "Potentially Hazardous"
                                                    : "Not Potentially Hazardous"}
                                            </strong>
                                        </div>

                                    </div>

                                </div>

                            ) : (
                                <p>No approaching asteroid information available.</p>
                            )}

                        </div>

                        <div className="dashboard-panel">

                            <div className="panel-heading">
                                <div>
                                    <h3>Hazard Classification</h3>
                                    <p>NASA classification breakdown</p>
                                </div>

                                <ShieldAlert size={21} />
                            </div>

                            <div className="hazard-summary">

                                <div className="hazard-number">
                                    <h1>{stats.hazardousAsteroids}</h1>
                                    <span>Potentially hazardous</span>
                                </div>

                                <div className="hazard-number safe">
                                    <h1>{stats.nonHazardousAsteroids}</h1>
                                    <span>Not classified as hazardous</span>
                                </div>

                            </div>

                            <div className="hazard-bar">
                                <div
                                    className="hazard-progress"
                                    style={{
                                        width: `${stats.totalAsteroids
                                                ? (stats.hazardousAsteroids /
                                                    stats.totalAsteroids) * 100
                                                : 0
                                            }%`
                                    }}
                                ></div>
                            </div>

                            <p className="classification-note">
                                NASA's classification is independent of
                                your personal proximity alert settings.
                            </p>

                        </div>

                    </div>

                    <div className="dashboard-panel asteroid-table-panel">

                        <div className="panel-heading">

                            <div>
                                <h3>Upcoming Asteroid Approaches</h3>
                                <p>Real-time information from NASA NeoWs</p>
                            </div>

                            <span className="record-count">
                                {asteroids.length} Records
                            </span>

                        </div>

                        <div className="table-responsive">

                            <table className="asteroid-table">

                                <thead>
                                    <tr>
                                        <th>Asteroid Name</th>
                                        <th>Approach Date</th>
                                        <th>Diameter</th>
                                        <th>Velocity</th>
                                        <th>Miss Distance</th>
                                        <th>Classification</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {asteroids.slice(0, 8).map((asteroid) => {

                                        const approach =
                                            asteroid.close_approach_data?.[0];

                                        return (

                                            <tr key={asteroid.id}>

                                                <td>
                                                    <strong>{asteroid.name}</strong>
                                                    <small>ID: {asteroid.id}</small>
                                                </td>

                                                <td>
                                                    {approach?.close_approach_date || "N/A"}
                                                </td>

                                                <td>
                                                    {asteroid.estimated_diameter
                                                        ?.kilometers
                                                        ?.estimated_diameter_min
                                                        ?.toFixed(3) || "N/A"} km
                                                </td>

                                                <td>
                                                    {Number(
                                                        approach?.relative_velocity
                                                            ?.kilometers_per_hour || 0
                                                    ).toLocaleString("en-IN", {
                                                        maximumFractionDigits: 0
                                                    })} km/h
                                                </td>

                                                <td>
                                                    {Number(
                                                        approach?.miss_distance
                                                            ?.kilometers || 0
                                                    ).toLocaleString("en-IN", {
                                                        maximumFractionDigits: 0
                                                    })} km
                                                </td>

                                                <td>
                                                    <span className={
                                                        asteroid.is_potentially_hazardous_asteroid
                                                            ? "status-badge danger"
                                                            : "status-badge safe"
                                                    }>
                                                        {asteroid.is_potentially_hazardous_asteroid
                                                            ? "Potentially Hazardous"
                                                            : "Non-Hazardous"}
                                                    </span>
                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </>

            )}

            <footer className="dashboard-footer">
                <p>
                    AsterWatch · Powered by NASA Near Earth Object Web Service
                </p>
            </footer>

        </div>

    );
};

export default Dashboard;