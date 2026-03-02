import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, InputGroup, Modal } from 'react-bootstrap';
import { FaBus, FaMapMarkerAlt, FaRoad, FaTrash, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { addRouteAPI, getTemplateViasAPI } from '../api/fetchApi';
import './AddRoutes.css';

const BRAND_RED = "#D32F2F";

// --- CACHE FOR SUGGESTIONS ---
const suggestionsCache = {};

export default function AddRoutes() {
    const navigate = useNavigate();

    const [startLoc, setStartLoc] = useState('');
    const [startCoords, setStartCoords] = useState(null);
    const [startLocationData, setStartLocationData] = useState(null);
    const [endLoc, setEndLoc] = useState('');
    const [endCoords, setEndCoords] = useState(null);
    const [endLocationData, setEndLocationData] = useState(null);
    const [viaRoute, setViaRoute] = useState('');
    const [viaOptions, setViaOptions] = useState([]);

    const [isStartValid, setIsStartValid] = useState(false);
    const [isEndValid, setIsEndValid] = useState(false);

    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');

    const [suggestions, setSuggestions] = useState([]);
    const [activeField, setActiveField] = useState(null);
    const [cursor, setCursor] = useState(-1); // Keyboard navigation index

    // --- NEW ROUTE MODAL STATE ---
    const [showModal, setShowModal] = useState(false);
    const [manualVia, setManualVia] = useState('');
    const [manualStops, setManualStops] = useState([]);
    const [newStopName, setNewStopName] = useState('');
    const [newStopData, setNewStopData] = useState(null);
    const [stopSuggestions, setStopSuggestions] = useState([]);

    // --- DEBUGGING LOGIC HERE ---
    useEffect(() => {
        const fetchVias = async () => {
            console.log(`Checking Vias for: ${startLoc} -> ${endLoc} | Valid? ${isStartValid && isEndValid}`);

            if (isStartValid && isEndValid && startLoc && endLoc) {
                try {
                    const response = await getTemplateViasAPI(startLoc, endLoc);
                    if (response.status === 200 && response.data.length > 0) {
                        setViaOptions(response.data);
                        setViaRoute(response.data[0].via);
                        setShowModal(false);
                    } else {
                        setViaOptions([]);
                        setViaRoute('');
                        setShowModal(true);
                    }
                } catch (error) {
                    console.error("API Error fetching vias:", error);
                }
            } else {
                setViaOptions([]);
            }
        };

        const timeoutId = setTimeout(fetchVias, 500);
        return () => clearTimeout(timeoutId);

    }, [startLoc, endLoc, isStartValid, isEndValid]);

    const debounceTimeout = React.useRef(null);

    const fetchSuggestions = (value, setSuggestionsFunc, bbox = null) => {
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        if (value.length < 3) {
            setSuggestionsFunc([]);
            return;
        }

        const cacheKey = `${value}_${bbox ? JSON.stringify(bbox) : 'nobbox'}`;

        if (suggestionsCache[cacheKey]) {
            setSuggestionsFunc(suggestionsCache[cacheKey]);
            return;
        }

        debounceTimeout.current = setTimeout(async () => {
            try {
                let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(value)}&limit=20`;

                if (bbox) {
                    url += `&bbox=${bbox.minLon},${bbox.minLat},${bbox.maxLon},${bbox.maxLat}`;
                } else {
                    url += `&lat=10.8505&lon=76.2711`;
                }

                const response = await fetch(url);
                const data = await response.json();

                if (data.features && data.features.length > 0) {
                    const indianLocations = data.features.filter(f => f.properties.country === "India");

                    const formattedSuggestions = indianLocations.map(feature => {
                        const name = feature.properties.name;
                        const county = feature.properties.county;
                        const state = feature.properties.state;

                        let displayName = name;
                        if (county && state && county !== name) {
                            displayName = `${name} (${county}, ${state})`;
                        } else if (state) {
                            displayName = `${name} (${state})`;
                        }

                        return {
                            name: name,
                            displayName: displayName,
                            coords: feature.geometry.coordinates,
                            district: county,
                            state: state
                        };
                    });

                    const uniqueNames = new Set();
                    const filteredSuggestions = formattedSuggestions.filter(item => {
                        if (!uniqueNames.has(item.name)) {
                            uniqueNames.add(item.name);
                            return true;
                        }
                        return false;
                    });

                    const top5 = filteredSuggestions.slice(0, 5);
                    suggestionsCache[cacheKey] = top5;
                    setSuggestionsFunc(top5);
                } else {
                    suggestionsCache[cacheKey] = [];
                    setSuggestionsFunc([]);
                }
            } catch (error) {
                console.error("Error fetching location:", error);
                setSuggestionsFunc([]);
            }
        }, 300);
    }

    const handleInputChange = (value, field) => {
        setCursor(-1); // Reset cursor on type
        if (field === 'start') {
            setStartLoc(value);
            setStartCoords(null);
            setStartLocationData(null);
            setIsStartValid(false);
            setActiveField('start');
        } else {
            setEndLoc(value);
            setEndCoords(null);
            setEndLocationData(null);
            setIsEndValid(false);
            setActiveField('end');
        }
        setSuggestions([]);
        fetchSuggestions(value, setSuggestions);
    };

    const handleSelectSuggestion = (place) => {
        if (activeField === 'start') {
            setStartLoc(place.name);
            setStartCoords(place.coords);
            setStartLocationData(place);
            setIsStartValid(true);
        } else {
            setEndLoc(place.name);
            setEndCoords(place.coords);
            setEndLocationData(place);
            setIsEndValid(true);
        }
        setSuggestions([]);
        setCursor(-1);
    };

    // Keyboard Handler
    const handleKeyDown = (e, suggestionList, selectFunc) => {
        if (suggestionList.length > 0) {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor(prev => (prev < suggestionList.length - 1 ? prev + 1 : prev));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor(prev => (prev > 0 ? prev - 1 : prev));
            } else if (e.key === "Enter") {
                e.preventDefault();
                if (cursor >= 0 && cursor < suggestionList.length) {
                    selectFunc(suggestionList[cursor]);
                }
            }
        }
    };

    // --- MANUAL ROUTE HANDLERS ---
    const [selectedValidStop, setSelectedValidStop] = useState(false);

    const handleStopInputChange = (value) => {
        setNewStopName(value);
        setNewStopData(null);
        setSelectedValidStop(false);
        setCursor(-1);

        let bbox = null;
        if (startCoords && endCoords) {
            const buffer = 0.1;
            bbox = {
                minLon: Math.min(startCoords[0], endCoords[0]) - buffer,
                minLat: Math.min(startCoords[1], endCoords[1]) - buffer,
                maxLon: Math.max(startCoords[0], endCoords[0]) + buffer,
                maxLat: Math.max(startCoords[1], endCoords[1]) + buffer
            };
        }

        fetchSuggestions(value, setStopSuggestions, bbox);
    }

    const handleSelectStopSuggestion = (place) => {
        setNewStopName(place.name);
        setNewStopData(place);
        setSelectedValidStop(true);
        setStopSuggestions([]);
        setCursor(-1);
    };

    const handleAddStop = () => {
        if (newStopName.trim() && selectedValidStop) {
            setManualStops([...manualStops, {
                name: newStopName,
                lat: newStopData?.coords?.[1],
                lon: newStopData?.coords?.[0],
                district: newStopData?.district,
                state: newStopData?.state
            }]);
            setNewStopName('');
            setNewStopData(null);
            setSelectedValidStop(false);
        }
    };

    const handleRemoveStop = (index) => {
        const newStops = [...manualStops];
        newStops.splice(index, 1);
        setManualStops(newStops);
    };

    const handleModalClose = () => {
        setViaOptions([]);
        setShowModal(false);
    };

    const handleModalSave = () => {
        if (!manualVia.trim()) {
            toast.error("Please enter a Via/Route Name.");
            return;
        }
        const exists = viaOptions.some(opt => opt.via === manualVia);
        if (!exists) {
            setViaOptions(prev => [...prev, { via: manualVia, stops: manualStops }]);
        }
        setViaRoute(manualVia);
        setShowModal(false);
        toast.success("New Path Details Added!");
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (!isStartValid || !isEndValid) {
            toast.error("Please select valid locations.");
            return;
        }
        if (startLoc.trim().toLowerCase() === endLoc.trim().toLowerCase()) {
            toast.error("Start and End cannot be the same!");
            return;
        }

        const finalVia = viaOptions.length > 0 ? viaRoute : "";

        const payload = {
            start_location: startLoc,
            end_location: endLoc,
            start_location_data: {
                lat: startLocationData?.coords?.[1],
                lon: startLocationData?.coords?.[0],
                district: startLocationData?.district,
                state: startLocationData?.state
            },
            end_location_data: {
                lat: endLocationData?.coords?.[1],
                lon: endLocationData?.coords?.[0],
                district: endLocationData?.district,
                state: endLocationData?.state
            },
            via: finalVia,
            stops: manualStops,
            trips: [{ start_time: startTime, end_time: endTime }]
        };

        try {
            const response = await addRouteAPI(payload);
            if (response && response.status === 201) {
                toast.success("Route Saved!");
                setTimeout(() => navigate('/bus-panel'), 1500);
            } else {
                toast.error("Failed to save.");
            }
        } catch (error) {
            toast.error("Server error.");
        }
    };

    return (
        <div className="add-route-wrapper">

            <div className="ar-header">
                <div className="ar-brand">
                    <div className="ar-brand-icon">
                        <FaBus />
                    </div>
                    Bus Operator Panel
                </div>
                <Button variant="outline-secondary" size="sm" onClick={() => navigate('/bus-panel')}>Dashboard</Button>
            </div>

            <Container className="flex-grow-1 d-flex align-items-center justify-content-center mb-5">
                <Card className="ar-card">
                    <div className="text-center mb-4">
                        <h2 className="fw-bold">Add Bus Route</h2>
                        <p className="text-muted">Select Start, End, and Path.</p>
                    </div>

                    <Form onSubmit={handleSave}>
                        <Row className="mb-3">
                            <Col md={6} className="position-relative mb-3 mb-md-0">
                                <Form.Label className="fw-bold small">Start Location</Form.Label>
                                <InputGroup>
                                    <InputGroup.Text className="ar-input-group-text"><FaMapMarkerAlt className={isStartValid ? "text-success" : "text-muted"} /></InputGroup.Text>
                                    <Form.Control 
                                        type="text" 
                                        placeholder="Type..." 
                                        className={`ar-input ${isStartValid ? "is-valid" : ""}`} 
                                        value={startLoc} 
                                        onChange={(e) => handleInputChange(e.target.value, 'start')} 
                                        onKeyDown={(e) => handleKeyDown(e, suggestions, handleSelectSuggestion)}
                                        onFocus={() => { setActiveField('start'); setCursor(-1); }}
                                        autoComplete="off"
                                    />
                                </InputGroup>
                                {activeField === 'start' && suggestions.length > 0 && (
                                    <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                                        {suggestions.map((p, i) => (
                                            <ListGroup.Item key={i} action active={cursor === i} onClick={() => handleSelectSuggestion(p)}>
                                                {p.displayName}
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                )}
                            </Col>

                            <Col md={6} className="position-relative">
                                <Form.Label className="fw-bold small">End Location</Form.Label>
                                <InputGroup>
                                    <InputGroup.Text className="ar-input-group-text"><FaMapMarkerAlt className={isEndValid ? "text-success" : "text-muted"} /></InputGroup.Text>
                                    <Form.Control 
                                        type="text" 
                                        placeholder="Type..." 
                                        className={`ar-input ${isEndValid ? "is-valid" : ""}`} 
                                        value={endLoc} 
                                        onChange={(e) => handleInputChange(e.target.value, 'end')} 
                                        onKeyDown={(e) => handleKeyDown(e, suggestions, handleSelectSuggestion)}
                                        onFocus={() => { setActiveField('end'); setCursor(-1); }}
                                        autoComplete="off"
                                    />
                                </InputGroup>
                                {activeField === 'end' && suggestions.length > 0 && (
                                    <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                                        {suggestions.map((p, i) => (
                                            <ListGroup.Item key={i} action active={cursor === i} onClick={() => handleSelectSuggestion(p)}>
                                                {p.displayName}
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                )}
                            </Col>
                        </Row>

                        {viaOptions.length > 0 && (
                            <div className="mb-4 ar-via-box">
                                <Form.Label className="fw-bold small text-dark">
                                    <FaRoad className="me-2 text-warning" />
                                    Select Route Path (Via)
                                </Form.Label>
                                <Form.Select
                                    className="border-0 shadow-sm"
                                    value={viaRoute}
                                    onChange={(e) => {
                                        if (e.target.value === "ADD_NEW_VIA_OPTION") {
                                            setManualVia('');
                                            setManualStops([]);
                                            setShowModal(true);
                                        } else {
                                            setViaRoute(e.target.value);
                                        }
                                    }}
                                >
                                    {viaOptions.map((opt, idx) => (
                                        <option key={idx} value={opt.via}>{opt.via}</option>
                                    ))}
                                    <option value="ADD_NEW_VIA_OPTION" className="fw-bold text-success">+ Add New Via Route</option>
                                </Form.Select>

                                {viaRoute && viaRoute !== "ADD_NEW_VIA_OPTION" && (
                                    <div className="mt-3">
                                        <small className="text-muted fw-bold">Intermediate Stops:</small>
                                        <div className="d-flex flex-wrap gap-2 mt-1">
                                            {(() => {
                                                const selectedOpt = viaOptions.find(o => o.via === viaRoute);
                                                const stopsDisplay = selectedOpt?.stops || manualStops;
                                                if (!stopsDisplay || stopsDisplay.length === 0) return <small className="text-muted">Direct Route (No intermediate stops)</small>;
                                                return stopsDisplay.map((stop, i) => (
                                                    <span key={i} className="badge bg-secondary opacity-75 rounded-pill px-3 py-2 fw-normal">
                                                        {i + 1}. {typeof stop === 'object' ? stop.name : stop}
                                                    </span>
                                                ));
                                            })()}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <hr className="my-4 opacity-25" />
                        <h5 className="fw-bold mb-3">Trip Times</h5>
                        <Row className="mb-4 bg-light p-3 rounded-3">
                            <Col md={6}><Form.Label className="small fw-bold">Start</Form.Label><Form.Control type="time" className="rounded-pill border-0 shadow-sm" value={startTime} onChange={(e) => setStartTime(e.target.value)} required /></Col>
                            <Col md={6}><Form.Label className="small fw-bold">End</Form.Label><Form.Control type="time" className="rounded-pill border-0 shadow-sm" value={endTime} onChange={(e) => setEndTime(e.target.value)} required /></Col>
                        </Row>

                        <div className='d-flex justify-content-center'>
                            <Button type="submit" className="ar-save-btn w-50" style={{ backgroundColor: isStartValid && isEndValid ? BRAND_RED : '#ccc', color: 'white' }} disabled={!isStartValid || !isEndValid}>
                            Save Route
                        </Button>
                        </div>
                    </Form>
                </Card>
            </Container>

            <Modal show={showModal} onHide={handleModalClose} centered backdrop="static" keyboard={false}>
                <Modal.Header>
                    <Modal.Title className="fw-bold fs-5">New Path Detected</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p className="text-muted small">
                        This route (<strong>{startLoc}</strong> to <strong>{endLoc}</strong>) is not in our database yet.
                    </p>

                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Route Name / Via</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="e.g. NH66, Main Road"
                            value={manualVia}
                            onChange={(e) => setManualVia(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Label className="fw-bold small">Intermediate Stops</Form.Label>
                    <ListGroup className="mb-2">
                        {manualStops.map((stop, index) => (
                            <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center py-1">
                                <span className="small">{index + 1}. {typeof stop === 'object' ? stop.name : stop}</span>
                                <Button variant="link" size="sm" className="text-danger p-0" onClick={() => handleRemoveStop(index)}>
                                    <FaTrash size={12} />
                                </Button>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>

                    <div className="position-relative">
                        <InputGroup size="sm">
                            <Form.Control
                                type="text"
                                placeholder="Add stop..."
                                value={newStopName}
                                onChange={(e) => handleStopInputChange(e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, stopSuggestions, handleSelectStopSuggestion)}
                                onFocus={() => setCursor(-1)}
                                autoComplete="off"
                            />
                            <Button variant="outline-primary" onClick={handleAddStop} disabled={!newStopName || !selectedValidStop}>
                                <FaPlus />
                            </Button>
                        </InputGroup>
                        {stopSuggestions.length > 0 && (
                            <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                                {stopSuggestions.map((p, i) => (
                                    <ListGroup.Item key={i} action active={cursor === i} onClick={() => handleSelectStopSuggestion(p)}>
                                        {p.displayName}
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" size="sm" onClick={handleModalClose}>Cancel</Button>
                    <Button variant="danger" size="sm" onClick={handleModalSave}>Save Path Details</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}