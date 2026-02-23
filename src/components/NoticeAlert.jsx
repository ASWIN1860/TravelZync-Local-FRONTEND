import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getMyNoticesAPI } from '../api/fetchApi';
import { useLocation } from 'react-router-dom';
import { FaBell } from 'react-icons/fa';

// Track displayed notices at the module level to avoid relying on toast.isActive
const displayedNotices = new Set();

export default function NoticeAlert() {
    const location = useLocation();

    // Do not show alerts on Admin Panel or Auth Pages so we don't interrupt login flows
    const isHiddenPage = location.pathname.startsWith('/admin-panel') ||
        ['/login', '/bus-register', '/forgot-password', '/reset-password'].some(p => location.pathname.includes(p));

    useEffect(() => {
        if (isHiddenPage) return;

        fetchNotices();
        const interval = setInterval(fetchNotices, 15000); // Check every 15s instead
        return () => clearInterval(interval);
    }, [isHiddenPage, location.pathname]);

    const fetchNotices = async () => {
        try {
            const res = await getMyNoticesAPI();
            const notices = res.data;

            const dismissedJSON = localStorage.getItem('dismissed_notices') || '[]';
            const dismissedIDs = JSON.parse(dismissedJSON);

            const unread = notices.find(n => !dismissedIDs.includes(n.id));

            if (unread) {
                // If we've already shown this notice in this session, skip!
                if (!displayedNotices.has(unread.id)) {
                    displayedNotices.add(unread.id);

                    const dateObj = new Date(unread.created_at);
                    const formatted_date = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    toast.info(
                        <div>
                            <h6 className="fw-bold mb-1"><FaBell className="me-2 text-warning" />{unread.title}</h6>
                            <small className="d-block text-muted mb-2">{formatted_date}</small>
                            <p className="mb-0" style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                                {unread.description.length > 150 ? unread.description.substring(0, 150) + '...' : unread.description}
                            </p>
                        </div>,
                        {
                            toastId: `notice-${unread.id}`,
                            position: "top-center",
                            autoClose: false, // Wait for them to dismiss it
                            closeOnClick: false,
                            draggable: false,
                            onClose: () => handleDismiss(unread.id)
                        }
                    );
                }
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDismiss = (noticeId) => {
        const dismissedJSON = localStorage.getItem('dismissed_notices') || '[]';
        let dismissedIDs = JSON.parse(dismissedJSON);
        if (!dismissedIDs.includes(noticeId)) {
            dismissedIDs.push(noticeId);
            localStorage.setItem('dismissed_notices', JSON.stringify(dismissedIDs));
        }
    };

    return null; // The visual component is entirely handled by Toastify globally!
}
