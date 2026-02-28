import { useState, useEffect } from 'react';
import { FaUsers, FaBus, FaMapMarkerAlt, FaRoute, FaTicketAlt } from 'react-icons/fa';
import {
    getAdminUsersAPI,
    getAdminBusesAPI,
    getAdminRoutesAPI,
    getAdminBookingsAPI
} from '../../api/fetchApi';
import './AdminDashboard.css';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        users: 0,
        buses: 0,
        routes: 0,
        bookings: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [users, buses, routes, bookings] = await Promise.all([
                getAdminUsersAPI(),
                getAdminBusesAPI(),
                getAdminRoutesAPI(),
                getAdminBookingsAPI()
            ]);

            setStats({
                users: users.data.length,
                buses: buses.data.length,
                routes: routes.data.length,
                bookings: bookings.data.length
            });
        } catch (error) {
            console.error("Error fetching admin stats:", error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { title: 'Total Users', count: stats.users, icon: <FaUsers />, color: '#0d6efd', bg: '#e7f1ff' },
        { title: 'Registered Buses', count: stats.buses, icon: <FaBus />, color: '#198754', bg: '#d1e7dd' },
        { title: 'Active Routes', count: stats.routes, icon: <FaRoute />, color: '#ffc107', bg: '#fff3cd' },
        { title: 'Total Bookings', count: stats.bookings, icon: <FaTicketAlt />, color: '#dc3545', bg: '#f8d7da' }
    ];

    if (loading) {
        return <div className="loader-container"><h5>Loading Dashboard...</h5></div>;
    }

    return (
        <div className="dashboard-container">
            <h2 className="dashboard-title">Dashboard Overview</h2>

            {/* Stats Grid */}
            <div className="stats-grid">
                {statCards.map((stat, idx) => (
                    <div className="stat-card" key={idx}>
                        <div 
                            className="stat-icon-box" 
                            style={{ backgroundColor: stat.bg, color: stat.color }}
                        >
                            {stat.icon}
                        </div>
                        <div className="stat-info">
                            <span className="stat-label">{stat.title}</span>
                            <h3 className="stat-value">{stat.count}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Welcome Section */}
            <div className="welcome-section">
                <div className="welcome-card fw-bold">
                    <h5>Welcome to the Super Admin Panel</h5>
                    <p>
                        Use the sidebar to navigate through different sections of the TravelSync platform. 
                        You have full access to view and manage users, buses, routes, locations, 
                        route templates, and bookings.
                    </p>
                </div>
            </div>
        </div>
    );
}