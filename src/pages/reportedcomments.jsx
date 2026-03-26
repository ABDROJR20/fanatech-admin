import React, { useState, useEffect } from 'react';
import { FaSearch, FaChevronLeft, FaChevronRight, FaFlag, FaTrash, FaCheck, FaBan } from 'react-icons/fa';
import { BsChevronDown } from 'react-icons/bs';
import { toast } from 'react-toastify';
import '../css/reportedcomments.css';

const ReportedComments = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const Api = process.env.REACT_APP_BACKEND_URL;

    const getMockData = () => [
        { id: 1, reporter: 'Abdullah', reporter_email: 'abd@yopmail.com', comment_author: 'John Doe', comment_text: 'This is inappropriate content that violates community guidelines.', reason: 'Hate Speech', reported_at: '2026-03-20T10:00:00Z', status: 'Pending', avatar: null },
        { id: 2, reporter: 'Sara Ahmed', reporter_email: 'sara@yopmail.com', comment_author: 'Spam Bot', comment_text: 'Buy followers now! Click here for cheap offers!!!', reason: 'Spam', reported_at: '2026-03-19T14:30:00Z', status: 'Resolved', avatar: null },
        { id: 3, reporter: 'Omar Khan', reporter_email: 'omar@yopmail.com', comment_author: 'Unknown User', comment_text: 'Totally false information being spread here.', reason: 'Misinformation', reported_at: '2026-03-18T09:15:00Z', status: 'Pending', avatar: null },
        { id: 4, reporter: 'Fatima', reporter_email: 'fatima@yopmail.com', comment_author: 'TrollAccount', comment_text: 'Offensive language directed at other users.', reason: 'Harassment', reported_at: '2026-03-17T16:45:00Z', status: 'Dismissed', avatar: null },
        { id: 5, reporter: 'Ali Hassan', reporter_email: 'ali@yopmail.com', comment_author: 'BadActor123', comment_text: 'Graphic content that is not appropriate for this platform.', reason: 'Explicit Content', reported_at: '2026-03-16T11:20:00Z', status: 'Pending', avatar: null },
    ];

    const loadReports = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/reported-comments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('API error');
            const result = await response.json();
            const data = Array.isArray(result.data) ? result.data : Array.isArray(result) ? result : [];
            setReports(data.length > 0 ? data : getMockData());
            setLoading(false);
        } catch (error) {
            setReports(getMockData());
            setLoading(false);
        }
    };

    useEffect(() => { loadReports(); }, []);

    const handleResolve = async (id) => {
        const token = localStorage.getItem('access_token');
        try {
            await fetch(`${Api}admin/reported-comments/${id}/resolve`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Report resolved');
            setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'Resolved' } : r));
        } catch {
            toast.error('Failed to resolve');
        }
    };

    const handleDismiss = async (id) => {
        const token = localStorage.getItem('access_token');
        try {
            await fetch(`${Api}admin/reported-comments/${id}/dismiss`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Report dismissed');
            setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'Dismissed' } : r));
        } catch {
            toast.error('Failed to dismiss');
        }
    };

    const handleDelete = async () => {
        const token = localStorage.getItem('access_token');
        try {
            await fetch(`${Api}admin/reported-comments/${deletingId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Comment deleted');
            setReports(prev => prev.filter(r => r.id !== deletingId));
            setShowDeleteModal(false);
        } catch {
            toast.error('Failed to delete');
            setShowDeleteModal(false);
        }
    };

    const getStatusStyle = (status) => {
        const s = { Pending: { bg: '#fef9c3', color: '#854d0e' }, Resolved: { bg: '#dcfce7', color: '#166534' }, Dismissed: { bg: '#f3f4f6', color: '#6b7280' } };
        return s[status] || s.Pending;
    };

    const getReasonStyle = (reason) => {
        const r = {
            'Hate Speech': { bg: '#fee2e2', color: '#991b1b' },
            'Spam': { bg: '#fef3c7', color: '#92400e' },
            'Misinformation': { bg: '#ede9fe', color: '#5b21b6' },
            'Harassment': { bg: '#fce7f3', color: '#9d174d' },
            'Explicit Content': { bg: '#ffedd5', color: '#9a3412' },
        };
        return r[reason] || { bg: '#f3f4f6', color: '#374151' };
    };

    const formatDate = (d) => {
        if (!d) return 'N/A';
        return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const stats = [
        { label: 'Total Reports', value: reports.length, color: '#ff2d2d', emoji: '🚩' },
        { label: 'Pending', value: reports.filter(r => r.status === 'Pending').length, color: '#d97706', emoji: '⏳' },
        { label: 'Resolved', value: reports.filter(r => r.status === 'Resolved').length, color: '#16a34a', emoji: '✅' },
        { label: 'Dismissed', value: reports.filter(r => r.status === 'Dismissed').length, color: '#6b7280', emoji: '🚫' },
    ];

    const filtered = reports.filter(r =>
        (r.comment_author || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.reporter || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.reason || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const indexOfLast = currentPage * itemsPerPage;
    const currentItems = filtered.slice(indexOfLast - itemsPerPage, indexOfLast);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    if (loading) return <div className="loader-container"><div className="theme-loader"></div></div>;

    return (
        <div className="reported-container">
            {/* Stats */}
            <div className="sub-stats-grid" style={{ paddingTop: '1rem' }}>
                {stats.map((s, i) => (
                    <div key={i} className="sub-stat-card">
                        <div className="sub-stat-icon" style={{ color: s.color }}>{s.emoji}</div>
                        <div className="sub-stat-value">{s.value}</div>
                        <div className="sub-stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Control Bar */}
            <div className="control-bar">
                <div className="search-wrapper">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search reports..."
                        className="search-input-field"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="action-buttons">
                    <button className="all-listing-btn">
                        All Reports <BsChevronDown size={12} />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="table-card">
                <div className="table-scroll-wrapper">
                    <div className="table-header rc-grid">
                        <span>Reporter</span>
                        <span>Comment Author</span>
                        <span>Comment</span>
                        <span style={{ textAlign: 'center' }}>Reason</span>
                        <span style={{ textAlign: 'center' }}>Date</span>
                        <span style={{ textAlign: 'center' }}>Status</span>
                        <span style={{ textAlign: 'center' }}>Actions</span>
                    </div>

                    {currentItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>
                            <FaFlag size={36} style={{ marginBottom: '1rem', color: '#ddd' }} />
                            <p>No reports found</p>
                        </div>
                    ) : currentItems.map((report, idx) => {
                        const statusStyle = getStatusStyle(report.status);
                        const reasonStyle = getReasonStyle(report.reason);
                        return (
                            <div key={report.id || idx} className="table-row rc-grid">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(report.reporter || 'U')}&background=ff2d2d&color=fff`}
                                        alt=""
                                        style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0 }}
                                    />
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '0.82rem' }}>{report.reporter}</div>
                                        <div style={{ fontSize: '0.72rem', color: '#999' }}>{report.reporter_email}</div>
                                    </div>
                                </div>
                                <span style={{ fontWeight: '600', fontSize: '0.82rem', textTransform: 'capitalize' }}>{report.comment_author}</span>
                                <span style={{ fontSize: '0.78rem', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={report.comment_text}>
                                    {report.comment_text}
                                </span>
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: reasonStyle.bg, color: reasonStyle.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700', whiteSpace: 'nowrap' }}>
                                        {report.reason}
                                    </span>
                                </div>
                                <span style={{ textAlign: 'center', fontSize: '0.78rem', color: '#555' }}>{formatDate(report.reported_at)}</span>
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700' }}>
                                        {report.status}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                                    {report.status === 'Pending' && (
                                        <>
                                            <button className="action-icon-btn view-btn" title="Resolve" onClick={() => handleResolve(report.id)}>
                                                <FaCheck size={12} />
                                            </button>
                                            <button className="action-icon-btn edit-btn" title="Dismiss" onClick={() => handleDismiss(report.id)}>
                                                <FaBan size={12} />
                                            </button>
                                        </>
                                    )}
                                    <button className="action-icon-btn delete-btn" title="Delete Comment" onClick={() => { setDeletingId(report.id); setShowDeleteModal(true); }}>
                                        <FaTrash size={12} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Pagination */}
            <div className="pagination-container">
                <button className="pagination-btn" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                    <FaChevronLeft size={12} />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>
                        {i + 1}
                    </button>
                ))}
                <button className="pagination-btn" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages || totalPages === 0}>
                    <FaChevronRight size={12} />
                </button>
            </div>

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="modal-overlay-user">
                    <div className="modal-form-user" style={{ textAlign: 'center', maxWidth: '380px' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.8rem', color: '#ef4444' }}>
                            <FaTrash />
                        </div>
                        <h3 style={{ marginBottom: '8px', fontSize: '1.1rem', fontWeight: '700' }}>Delete Comment?</h3>
                        <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Are you sure you want to delete this comment permanently?</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button onClick={() => setShowDeleteModal(false)} style={{ padding: '10px 24px', borderRadius: '8px', border: '1px solid #ddd', background: 'transparent', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Cancel</button>
                            <button onClick={handleDelete} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#ef4444', color: 'white', cursor: 'pointer', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportedComments;
