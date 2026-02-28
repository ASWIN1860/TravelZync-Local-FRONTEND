import { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge } from 'react-bootstrap';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminBusesAPI, patchAdminBusAPI } from '../../api/fetchApi';

export default function AdminBusApprovals() {
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBuses();
    }, []);

    const fetchBuses = async () => {
        try {
            const res = await getAdminBusesAPI();
            // Filter to only show pending buses
            const pendingBuses = res.data.filter(b => b.status === 'pending');
            
            // --- Logic Change: Sort alphabetically by Bus Name ---
            const sortedBuses = pendingBuses.sort((a, b) => 
                (a.bus_name || "").localeCompare(b.bus_name || "")
            );

            setBuses(sortedBuses);
        } catch (err) {
            toast.error('Failed to load buses');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, newStatus) => {
        if (window.confirm(`Are you sure you want to mark this bus as ${newStatus}?`)) {
            try {
                await patchAdminBusAPI(id, { status: newStatus });
                toast.success(`Bus operator ${newStatus} successfully`);
                // Remove the bus from the list after it's approved or rejected
                setBuses(buses.filter(b => b.id !== id));
            } catch (error) {
                toast.error("Failed to update status");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Pending Bus Approvals</h2>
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
                                <th>Registration No.</th>
                                <th>Operator Email</th>
                                <th>Registration Status</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {buses.map(bus => (
                                <tr key={bus.id}>
                                    <td>{bus.id}</td>
                                    <td className="fw-bold">{bus.bus_name}</td>
                                    <td><Badge bg="secondary">{bus.reg_number}</Badge></td>
                                    <td>{bus.user_email}</td>
                                    <td>
                                        <Badge bg="warning" text="dark">Pending</Badge>
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-success"
                                            size="sm"
                                            className="me-2"
                                            onClick={() => handleUpdateStatus(bus.id, 'approved')}
                                            title="Approve"
                                        >
                                            <FaCheckCircle /> Approve
                                        </Button>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleUpdateStatus(bus.id, 'rejected')}
                                            title="Reject"
                                        >
                                            <FaTimesCircle /> Reject
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {buses.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">No pending approvals at the moment.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}