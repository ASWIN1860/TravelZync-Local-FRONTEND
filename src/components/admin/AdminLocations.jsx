import { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge } from 'react-bootstrap';
import { FaTrash, FaMapMarkerAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminLocationsAPI, deleteAdminLocationAPI } from '../../api/fetchApi';

export default function AdminLocations() {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        try {
            const res = await getAdminLocationsAPI();
            
            // --- Logic Change: Sort alphabetically by location name ---
            const sortedLocations = res.data.sort((a, b) => 
                (a.name || "").localeCompare(b.name || "")
            );
            
            setLocations(sortedLocations);
        } catch (err) {
            toast.error('Failed to load locations');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this location? It might break associated routes if they reference it.")) {
            try {
                await deleteAdminLocationAPI(id);
                toast.success("Location deleted successfully");
                setLocations(locations.filter(loc => loc.id !== id));
            } catch (error) {
                toast.error("Failed to delete location");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Manage Locations</h2>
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
                                <th>Location Name</th>
                                <th>Latitude</th>
                                <th>Longitude</th>
                                <th>District</th>
                                <th>State</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {locations.map(loc => (
                                <tr key={loc.id}>
                                    <td>{loc.id}</td>
                                    <td className="fw-bold">
                                        <FaMapMarkerAlt className="text-danger me-2" />
                                        {loc.name}
                                    </td>
                                    <td>{parseFloat(loc.latitude).toFixed(4)}</td>
                                    <td>{parseFloat(loc.longitude).toFixed(4)}</td>
                                    <td>{loc.district || '--'}</td>
                                    <td>{loc.state || '--'}</td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(loc.id)}
                                        >
                                            <FaTrash />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {locations.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center py-4 text-muted">No locations found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}