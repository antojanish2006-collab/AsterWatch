import React from "react";
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Orbit,
    Telescope,
    Bookmark,
    BarChart3,
    Bell,
    Settings,
    Rocket
} from "lucide-react";

const Sidebar = () => {

    const menuItems = [
        { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
        { name: "Asteroid Explorer", path: "/explorer", icon: Telescope },
        { name: "My Watchlist", path: "/watchlist", icon: Bookmark },
        { name: "Analytics", path: "/analytics", icon: BarChart3 },
        { name: "Notifications", path: "/notifications", icon: Bell },
        { name: "Settings", path: "/settings", icon: Settings }
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <div className="brand-icon">
                    <Orbit size={25} />
                </div>

                <div>
                    <h4>ASTERWATCH</h4>
                    <span>ASTEROID MONITORING</span>
                </div>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-label">MAIN MENU</p>

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </div>

            <div className="sidebar-bottom">
                <Rocket size={19} />
                <div>
                    <strong>AsterWatch</strong>
                    <p>NASA Data Integration</p>
                </div>
            </div>

        </aside>
    );
};

export default Sidebar;