import { useState, useEffect } from 'react';
import { Form, Button, Card, Spinner } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { createAdminNoticeAPI, getAdminUsersAPI } from '../../api/fetchApi';

export default function AdminNotice() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [targetAudience, setTargetAudience] = useState('all_users');
    const [specificUserId, setSpecificUserId] = useState('');

    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        // Fetch users if specific_user is selected or we can just fetch them preemptively to populate the dropdown
        if (targetAudience === 'specific_user' && users.length === 0) {
            fetchUsers();
        }
    }, [targetAudience]);

    const fetchUsers = async () => {
        setLoadingUsers(true);
        try {
            const res = await getAdminUsersAPI();
            setUsers(res.data);
        } catch (error) {
            toast.error("Failed to load users for specific targeting");
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim() || !description.trim()) {
            return toast.warning("Title and description are required.");
        }

        if (targetAudience === 'specific_user' && !specificUserId) {
            return toast.warning("Please select a specific user.");
        }

        const payload = {
            title,
            description,
            target_audience: targetAudience,
            specific_user: targetAudience === 'specific_user' ? specificUserId : null
        };

        setSubmitting(true);
        try {
            await createAdminNoticeAPI(payload);
            toast.success("Notice broadcasted successfully!");
            // Reset form
            setTitle('');
            setDescription('');
            setTargetAudience('all_users');
            setSpecificUserId('');
        } catch (error) {
            console.error(error);
            toast.error("Failed to broadcast notice.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Broadcast Notice</h2>
            </div>

            <Card className="shadow-sm border-0">
                <Card.Body className="p-4">
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold">Notice Title</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter title (e.g., System Maintenance)"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold">Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={5}
                                placeholder="Enter the detailed notice message..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold">Target Audience</Form.Label>
                            <Form.Select
                                value={targetAudience}
                                onChange={(e) => setTargetAudience(e.target.value)}
                            >
                                <option value="all_users">All Users</option>
                                <option value="all_bus_operators">All Bus Operators</option>
                                <option value="all_passengers">All Passengers / Travelers</option>
                                <option value="specific_user">Specific User</option>
                            </Form.Select>
                        </Form.Group>

                        {/* Conditional Rendering for Specific User */}
                        {targetAudience === 'specific_user' && (
                            <Form.Group className="mb-4 bg-light p-3 rounded border">
                                <Form.Label className="fw-bold text-danger">Select Specific User</Form.Label>
                                {loadingUsers ? (
                                    <div className="d-flex align-items-center">
                                        <Spinner animation="border" size="sm" className="me-2" /> Loading users...
                                    </div>
                                ) : (
                                    <Form.Select
                                        value={specificUserId}
                                        onChange={(e) => setSpecificUserId(e.target.value)}
                                        required={targetAudience === 'specific_user'}
                                    >
                                        <option value="">-- Choose a user --</option>
                                        {users.map(u => (
                                            <option key={u.id} value={u.id}>
                                                {u.email || u.username} {u.is_superuser ? '(Admin)' : ''}
                                            </option>
                                        ))}
                                    </Form.Select>
                                )}
                            </Form.Group>
                        )}

                        <div className="d-flex justify-content-end mt-4">
                            <Button variant="danger" type="submit" disabled={submitting} className="px-4">
                                {submitting ? <Spinner animation="border" size="sm" /> : 'Send Notice'}
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </div>
    );
}
