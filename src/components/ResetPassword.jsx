import React, { useState } from 'react';
import { Container, Card, Form, Button, InputGroup } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { resetPasswordAPI } from '../api/fetchApi';

export default function ResetPassword() {
    const { uid, token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // Visibility states
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) return toast.error("Passwords do not match");

        try {
            const res = await resetPasswordAPI({ password, uidb64: uid, token });
            if (res.status === 200) {
                toast.success("Password Reset Successful! Login now.");
                navigate('/login');
            }
        } catch (error) {
            toast.error("Invalid or Expired Link.");
        }
    };

    const toggleStyle = { 
        cursor: 'pointer', 
        background: '#f8f9fa', 
        border: '1px solid #ced4da', 
        borderLeft: 'none',
        borderTopRightRadius: '8px', 
        borderBottomRightRadius: '8px' 
    };

    const inputStyle = {
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Card className="p-4 shadow-sm border-2" style={{ width: '400px' }}>
                <h3 className="text-center fw-bold mb-3 text-danger">New Password</h3>
                <Form onSubmit={handleSubmit}>
                    
                    {/* New Password Field */}
                    <Form.Group className="mb-3">
                        <InputGroup>
                            <Form.Control
                                type={showPassword ? "text" : "password"}
                                placeholder="New Password"
                                pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$"
                                title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character."
                                onPaste={(e) => e.preventDefault()}
                                onChange={(e) => setPassword(e.target.value)}
                                style={inputStyle}
                                required
                            />
                            <InputGroup.Text 
                                onClick={() => setShowPassword(!showPassword)} 
                                style={toggleStyle}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </InputGroup.Text>
                        </InputGroup>
                    </Form.Group>

                    {/* Confirm Password Field */}
                    <Form.Group className="mb-3">
                        <InputGroup>
                            <Form.Control
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirm Password"
                                pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$"
                                title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character."
                                onPaste={(e) => e.preventDefault()}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                style={inputStyle}
                                required
                            />
                            <InputGroup.Text 
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                                style={toggleStyle}
                            >
                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </InputGroup.Text>
                        </InputGroup>
                    </Form.Group>

                    <div className='d-flex justify-content-center'>
                        <Button variant="danger" type="submit" className=" fw-bold mt-3">Reset Password</Button>
                    </div>
                </Form>
            </Card>
        </Container>
    );
}