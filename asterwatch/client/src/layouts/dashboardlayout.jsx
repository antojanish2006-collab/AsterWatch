import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";

const DashboardLayout = () => {

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <Topbar />

                <div className="dashboard-content">
                    <Outlet />
                </div>

            </main>

        </div>
    );
};

export default DashboardLayout;