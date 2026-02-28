import { useState, useEffect } from 'react';
import { Table, Button, Spinner } from 'react-bootstrap';
import { FaTrash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminUsersAPI, deleteAdminUserAPI } from '../../api/fetchApi';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await getAdminUsersAPI();
            
            // --- Logic Change: Sort alphabetically by username ---
            const sortedUsers = res.data.sort((a, b) => 
                a.username.localeCompare(b.username)
            );
            
            setUsers(sortedUsers);
        } catch (err) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, isSuperuser) => {
        if (isSuperuser) {
            toast.warning("Cannot delete a superuser!");
            return;
        }

        if (window.confirm("Are you sure you want to delete this user?")) {
            try {
                await deleteAdminUserAPI(id);
                toast.success("User deleted successfully");
                setUsers(users.filter(u => u.id !== id));
            } catch (error) {
                toast.error("Failed to delete user");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Manage Users</h2>
                <Button variant="danger" disabled>Add User</Button>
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
                                <th>Username</th>
                                <th>Email</th>
                                <th>Staff Status</th>
                                <th>Superuser</th>
                                <th>Joined</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td className="fw-bold">{user.username}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        {user.is_staff
                                            ? <FaCheckCircle className="text-success" />
                                            : <FaTimesCircle className="text-muted" />}
                                    </td>
                                    <td>
                                        {user.is_superuser
                                            ? <FaCheckCircle className="text-danger" />
                                            : <FaTimesCircle className="text-muted" />}
                                    </td>
                                    <td>{new Date(user.date_joined).toLocaleDateString()}</td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(user.id, user.is_superuser)}
                                            disabled={user.is_superuser}
                                        >
                                            <FaTrash />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center py-4 text-muted">No users found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}