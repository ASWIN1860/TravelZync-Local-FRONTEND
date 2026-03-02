import { useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { Container, Nav, Navbar, Button } from 'react-bootstrap';
import { FaUsers, FaBus, FaMapMarkerAlt, FaRoute, FaClipboardList, FaTicketAlt, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';
import {  MdAdminPanelSettings} from "react-icons/md";
import { RiAdminFill } from "react-icons/ri";

import './AdminLayout.css';

export default function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('user_name');
        navigate('/login', { replace: true });
    };

    const navLinks = [
        { path: '/admin-panel', icon: <FaTachometerAlt />, label: 'Dashboard', exact: true },
        { path: '/admin-panel/users', icon: <FaUsers />, label: 'Users' },
        { path: '/admin-panel/buses', icon: <FaBus />, label: 'Buses' },
        { path: '/admin-panel/bus-approvals', icon: <FaClipboardList />, label: 'Bus Approvals' },
        { path: '/admin-panel/routes', icon: <FaRoute />, label: 'Routes' },
        { path: '/admin-panel/locations', icon: <FaMapMarkerAlt />, label: 'Locations' },
        { path: '/admin-panel/templates', icon: <FaClipboardList />, label: 'Templates' },
        { path: '/admin-panel/bookings', icon: <FaTicketAlt />, label: 'Bookings' },
    ];

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <div className="admin-sidebar bg-dark text-white">
                <div className=" p-3 text-center border-bottom border-secondary">
                    <h4 className="text-light fw-bold"><MdAdminPanelSettings style={{marginBottom:'6px'}}/>Admin Panel</h4>
                    <small className="text-white fw-bold">TravelZync</small>
                </div>
                <Nav className="flex-column p-2 admin-nav">
                    {navLinks.map((link) => {
                        const isActive = link.exact
                            ? location.pathname === link.path
                            : location.pathname.startsWith(link.path);
                        return (
                            <Nav.Link
                                as={Link}
                                to={link.path}
                                key={link.path}
                                className={`text-white p-3 rounded mb-1 ${isActive ? 'bg-danger' : 'hover-bg-secondary'}`}
                            >
                                <span className="me-2">{link.icon}</span>
                                {link.label}
                            </Nav.Link>
                        )
                    })}
                </Nav>
                <div className="p-3 mt-auto border-top border-secondary">
                    <Button variant="outline-light" className="w-100 d-flex align-items-center justify-content-center" onClick={handleLogout}>
                        <FaSignOutAlt className="me-2" /> Logout
                    </Button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="admin-content flex-grow-1 bg-light">
                {/* Top Navbar */}
                <Navbar bg="white" expand="lg" className="shadow-sm mb-4 border-bottom">
                    <Container fluid>
                        <Navbar.Brand className="fw-bold text-danger d-flex align-items-center gap-1">TravelZync Administration<RiAdminFill /></Navbar.Brand>
                        <Navbar.Toggle aria-controls="basic-navbar-nav" />
                        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
                            <Navbar.Text className='text-light'>
                                Signed in as- <span className="fw-bold text-light fw-bold">Super Admin</span>
                            </Navbar.Text>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>

                {/* Page Content */}
                <Container fluid className="px-4">
                    <Outlet />
                </Container>
            </div>
        </div>
    );
}
