import { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge } from 'react-bootstrap';
import { FaTrash, FaClipboardList } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getAdminTemplatesAPI, deleteAdminTemplateAPI } from '../../api/fetchApi';

export default function AdminTemplates() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const res = await getAdminTemplatesAPI();
            
            // --- Logic Change: Sort alphabetically by Start Location Name ---
            const sortedTemplates = res.data.sort((a, b) => 
                (a.start_location_name || "").localeCompare(b.start_location_name || "")
            );
            
            setTemplates(sortedTemplates);
        } catch (err) {
            toast.error('Failed to load templates');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this route template?")) {
            try {
                await deleteAdminTemplateAPI(id);
                toast.success("Template deleted successfully");
                setTemplates(templates.filter(t => t.id !== id));
            } catch (error) {
                toast.error("Failed to delete template");
            }
        }
    };

    return (
        <div className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className='fw-bold'>Manage Route Templates</h2>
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
                                <th>Start Location</th>
                                <th>End Location</th>
                                <th>Creator's Email</th>
                                <th>Frequency</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {templates.map(template => (
                                <tr key={template.id}>
                                    <td>{template.id}</td>
                                    <td className="fw-bold">{template.start_location_name}</td>
                                    <td className="fw-bold">{template.end_location_name}</td>
                                    <td>{template.creator_email || <span className="text-muted fst-italic">System</span>}</td>
                                    <td><Badge bg="info">{template.frequency || 1}</Badge></td>
                                    <td className="text-center">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(template.id)}
                                        >
                                            <FaTrash />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {templates.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">No route templates found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                )}
            </div>
        </div>
    );
}