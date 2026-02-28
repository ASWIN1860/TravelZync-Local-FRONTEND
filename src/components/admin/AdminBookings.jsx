import { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge } from 'react-bootstrap';
import { FaTrash, FaCheckCircle, FaTimesCircle} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminBookingsAPI, deleteAdminBookingAPI } from '../../api/fetchApi';

export default function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await getAdminBookingsAPI();
            
            // --- Logic Change: Sort alphabetically by Bus Name ---
            const sortedBookings = res.data.sort((a, b) => 
                (a.bus_name || "").localeCompare(b.bus_name || "")
            );
            
            setBookings(sortedBookings);
        } catch (err) {
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this booking record?")) {
            try {
                await deleteAdminBookingAPI(id);
                toast.success("Booking deleted successfully");
                setBookings(bookings.filter(b => b.id !== id));
            } catch (error) {
                toast.error("Failed to delete booking");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Manage Bookings(Tickets)</h2>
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
                                <th>Ticket ID</th>
                                <th>Bus Name</th>
                                <th>User Email</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Price</th>
                                <th>Verified</th>
                                <th>Date</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id}>
                                    <td><Badge bg="dark">{booking.ticket_id}</Badge></td>
                                    <td className="fw-bold">{booking.bus_name}</td>
                                    <td>{booking.user_email || '--'}</td>
                                    <td>{booking.from_loc}</td>
                                    <td>{booking.to_loc}</td>
                                    <td className="text-success fw-bold">₹{booking.price}</td>
                                    <td>
                                        {booking.is_verified
                                            ? <FaCheckCircle className="text-success" />
                                            : <FaTimesCircle className="text-danger" />}
                                    </td>
                                    <td>{new Date(booking.created_at).toLocaleDateString()}</td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(booking.id)}
                                        >
                                            <FaTrash />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {bookings.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="text-center py-4 text-muted">No bookings found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}