import { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { FaUsers, FaBus, FaMapMarkerAlt, FaRoute, FaTicketAlt } from 'react-icons/fa';
import {
    getAdminUsersAPI,
    getAdminBusesAPI,
    getAdminRoutesAPI,
    getAdminBookingsAPI
} from '../../api/fetchApi';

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
        { title: 'Total Users', count: stats.users, icon: <FaUsers />, color: 'primary', bg: '#e7f1ff' },
        { title: 'Registered Buses', count: stats.buses, icon: <FaBus />, color: 'success', bg: '#d1e7dd' },
        { title: 'Active Routes', count: stats.routes, icon: <FaRoute />, color: 'warning', bg: '#fff3cd' },
        { title: 'Total Bookings', count: stats.bookings, icon: <FaTicketAlt />, color: 'danger', bg: '#f8d7da' }
    ];

    if (loading) {
        return <div className="text-center mt-5"><h5>Loading Dashboard...</h5></div>;
    }

    return (
        <div className="admin-dashboard py-4">
            <h2 className="mb-4">Dashboard Overview</h2>

            <Row className="g-4 mb-4">
                {statCards.map((stat, idx) => (
                    <Col md={6} lg={3} key={idx}>
                        <Card className="admin-stat-card h-100 shadow-sm">
                            <Card.Body className="d-flex align-items-center">
                                <div
                                    className={`admin-icon-container text-${stat.color} me-3`}
                                    style={{ backgroundColor: stat.bg }}
                                >
                                    {stat.icon}
                                </div>
                                <div>
                                    <h6 className="text-muted mb-1 text-uppercase">{stat.title}</h6>
                                    <h3 className="mb-0 fw-bold">{stat.count}</h3>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row>
                <Col md={12}>
                    <Card className="shadow-sm border-0">
                        <Card.Body>
                            <h5>Welcome to the Super Admin Panel</h5>
                            <p className="text-muted">
                                Use the sidebar to navigate through different sections of the TravelSync platform. You have full access to view and manage users, buses, routes, locations, route templates, and bookings.
                            </p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}
