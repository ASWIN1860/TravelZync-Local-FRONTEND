import { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { FaTrash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminRoutesAPI, deleteAdminRouteAPI } from '../../api/fetchApi';

export default function AdminRoutes() {
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoutes();
    }, []);

    const fetchRoutes = async () => {
        try {
            const res = await getAdminRoutesAPI();
            
            // --- Logic Change: Sort alphabetically by Bus Name ---
            const sortedRoutes = res.data.sort((a, b) => 
                (a.bus_name || "").localeCompare(b.bus_name || "")
            );
            
            setRoutes(sortedRoutes);
        } catch (err) {
            toast.error('Failed to load routes');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this route?")) {
            try {
                await deleteAdminRouteAPI(id);
                toast.success("Route deleted successfully");
                setRoutes(routes.filter(r => r.id !== id));
            } catch (error) {
                toast.error("Failed to delete route");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Manage Routes</h2>
            </div>

            <div className="admin-table-container">
                {loading ? (
                    <div className="text-center py-5">
                        <Spinner animation="border" variant="danger" />
                    </div>
                ) : (
                    <Table responsive hover className="admin-table mb-0">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Bus Name</th>
                                <th>Start Location</th>
                                <th>Intermediate Stops</th>
                                <th>End Location</th>
                                <th>Start Time</th>
                                <th>End Time</th>
                                <th>Status</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {routes.map(route => (
                                <tr key={route.id}>
                                    <td>{route.id}</td>
                                    <td className="fw-bold">{route.bus_name}</td>
                                    <td>{route.start_location_name}</td>
                                    <td>
                                        {route.intermediate_stops && route.intermediate_stops.length > 0 ? (
                                            <OverlayTrigger
                                                placement="top"
                                                overlay={
                                                    <Tooltip id={`tooltip-${route.id}`}>
                                                        {route.intermediate_stops.join(', ')}
                                                    </Tooltip>
                                                }
                                            >
                                                <Badge bg="info" style={{ cursor: 'pointer' }} className="fw-normal text-dark text-truncate">
                                                    {route.intermediate_stops[0]} {route.intermediate_stops.length > 1 && `(+${route.intermediate_stops.length - 1})`}
                                                </Badge>
                                            </OverlayTrigger>
                                        ) : (
                                            <span className="text-muted small">None</span>
                                        )}
                                    </td>
                                    <td>{route.end_location_name}</td>
                                    <td>{route.start_time || '--'}</td>
                                    <td>{route.end_time || '--'}</td>
                                    <td>
                                        {route.is_active
                                            ? <Badge bg="success">Active</Badge>
                                            : <Badge bg="secondary">Inactive</Badge>}
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(route.id)}
                                        >
                                            <FaTrash />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {routes.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="text-center py-4 text-muted">No routes found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}