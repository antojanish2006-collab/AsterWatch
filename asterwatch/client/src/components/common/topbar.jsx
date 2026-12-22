import React from "react";
import { Search, Sun, Moon, Bell } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLocation } from "react-router-dom";

const Topbar = () => {

    const { theme, toggleTheme } = useTheme();
    const location = useLocation();

    const pageTitles = {
        "/dashboard": "Overview",
        "/explorer": "Asteroid Explorer",
        "/watchlist": "My Watchlist",
        "/analytics": "Analytics",
        "/notifications": "Notifications",
        "/settings": "Settings"
    };

    return (
        <header className="topbar">

            <div className="topbar-title">
                <h3>{pageTitles[location.pathname] || "AsterWatch"}</h3>
                <p>Explore and monitor near-earth objects</p>
            </div>

            <div className="topbar-actions">

                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search asteroids..."
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && e.target.value.trim()) {
                                window.location.href =
                                    `/explorer?search=${encodeURIComponent(e.target.value.trim())}`;
                            }
                        }}
                    />
                </div>

                <button
                    className="icon-button"
                    onClick={toggleTheme}
                    title="Toggle theme"
                >
                    {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <button
                    className="icon-button"
                    onClick={() => window.location.href = "/notifications"}
                    title="Notifications"
                >
                    <Bell size={20} />
                </button>

            </div>

        </header>
    );
};

export default Topbar;