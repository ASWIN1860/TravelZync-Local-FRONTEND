import { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge } from 'react-bootstrap';
import { FaTrash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminBusesAPI, deleteAdminBusAPI, patchAdminBusAPI } from '../../api/fetchApi';

export default function AdminBuses() {
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBuses();
    }, []);

    const fetchBuses = async () => {
        try {
            const res = await getAdminBusesAPI();
            
            // --- Logic Change: Sort alphabetically by bus_name ---
            const sortedBuses = res.data.sort((a, b) => 
                a.bus_name.localeCompare(b.bus_name)
            );
            
            setBuses(sortedBuses);
        } catch (err) {
            toast.error('Failed to load buses');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this bus? All associated routes and tickets will be affected.")) {
            try {
                await deleteAdminBusAPI(id);
                toast.success("Bus deleted successfully");
                setBuses(buses.filter(b => b.id !== id));
            } catch (error) {
                toast.error("Failed to delete bus");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Manage Buses</h2>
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
                                <th>Seats</th>
                                <th>UPI ID</th>
                                <th>Booking Status</th>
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
                                    <td>{bus.total_seats}</td>
                                    <td>{bus.upi_id || '--'}</td>
                                    <td>
                                        {bus.is_booking_open
                                            ? <Badge bg="success">Open</Badge>
                                            : <Badge bg="danger">Closed</Badge>}
                                    </td>
                                    <td>
                                        {bus.status === 'approved' && <Badge bg="success">Approved</Badge>}
                                        {bus.status === 'pending' && <Badge bg="warning" text="dark">Pending</Badge>}
                                        {bus.status === 'rejected' && <Badge bg="danger">Rejected</Badge>}
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(bus.id)}
                                            title="Delete Bus"
                                        >
                                            <FaTrash />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {buses.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="text-center py-4 text-muted">No buses found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}