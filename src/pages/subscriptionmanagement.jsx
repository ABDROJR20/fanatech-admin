import React, { useState, useEffect } from 'react';
import { FaSearch, FaChevronLeft, FaChevronRight, FaCrown } from 'react-icons/fa';
import { BsChevronDown } from 'react-icons/bs';
import { toast } from 'react-toastify';
import '../css/subscriptionmanagement.css';

const SubscriptionManagement = () => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const Api = process.env.REACT_APP_BACKEND_URL;

    const loadSubscriptions = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/subscriptions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('API error');
            const result = await response.json();
            const data = Array.isArray(result.data) ? result.data : Array.isArray(result) ? result : [];
            setSubscriptions(data.length > 0 ? data : getMockData());
            setLoading(false);
        } catch (error) {
            console.error('Error loading subscriptions:', error);
            setSubscriptions(getMockData());
            setLoading(false);
        }
    };

    const getMockData = () => [
        { id: 1, user_name: 'Abdullah', email: 'abdullah@yopmail.com', plan: 'Premium', amount: '$9.99', start_date: '2026-01-01', end_date: '2027-01-01', status: 'Active', avatar: null },
        { id: 2, user_name: 'Sara Ahmed', email: 'sara@yopmail.com', plan: 'Premium', amount: '$9.99', start_date: '2026-02-15', end_date: '2027-02-15', status: 'Active', avatar: null },
        { id: 3, user_name: 'Omar Khan', email: 'omar@yopmail.com', plan: 'Basic', amount: '$4.99', start_date: '2025-11-01', end_date: '2026-11-01', status: 'Expired', avatar: null },
        { id: 4, user_name: 'Fatima Malik', email: 'fatima@yopmail.com', plan: 'Premium', amount: '$9.99', start_date: '2026-03-01', end_date: '2027-03-01', status: 'Active', avatar: null },
        { id: 5, user_name: 'Ali Hassan', email: 'ali@yopmail.com', plan: 'Basic', amount: '$4.99', start_date: '2026-03-10', end_date: '2027-03-10', status: 'Cancelled', avatar: null },
    ];

    useEffect(() => {
        loadSubscriptions();
    }, []);

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getStatusStyle = (status) => {
        const styles = {
            Active: { bg: '#dcfce7', color: '#166534' },
            Expired: { bg: '#f3f4f6', color: '#6b7280' },
            Cancelled: { bg: '#fee2e2', color: '#991b1b' },
        };
        return styles[status] || { bg: '#f3f4f6', color: '#6b7280' };
    };

    const stats = [
        { label: 'Total Subscribers', value: subscriptions.length, icon: '👑', color: '#ff2d2d' },
        { label: 'Active', value: subscriptions.filter(s => s.status === 'Active').length, icon: '✅', color: '#16a34a' },
        { label: 'Expired', value: subscriptions.filter(s => s.status === 'Expired').length, icon: '⏰', color: '#d97706' },
        { label: 'Cancelled', value: subscriptions.filter(s => s.status === 'Cancelled').length, icon: '❌', color: '#ef4444' },
    ];

    const filtered = subscriptions.filter(s =>
        (s.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.email || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filtered.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    if (loading) {
        return (
            <div className="loader-container">
                <div className="theme-loader"></div>
            </div>
        );
    }

    return (
        <div className="sub-management-container">
            {/* Stats Row */}
            <div className="sub-stats-grid">
                {stats.map((stat, i) => (
                    <div key={i} className="sub-stat-card">
                        <div className="sub-stat-icon" style={{ color: stat.color }}>{stat.icon}</div>
                        <div className="sub-stat-value">{stat.value}</div>
                        <div className="sub-stat-label">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Control Bar */}
            <div className="control-bar">
                <div className="search-wrapper">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search subscriptions..."
                        className="search-input-field"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="action-buttons">
                    <button className="all-listing-btn">
                        All Plans <BsChevronDown size={12} />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="table-card">
                <div className="table-scroll-wrapper">
                    <div className="table-header sub-grid">
                        <span>Subscriber</span>
                        <span>Email</span>
                        <span style={{ textAlign: 'center' }}>Plan</span>
                        <span style={{ textAlign: 'center' }}>Amount</span>
                        <span style={{ textAlign: 'center' }}>Start Date</span>
                        <span style={{ textAlign: 'center' }}>End Date</span>
                        <span style={{ textAlign: 'center' }}>Status</span>
                    </div>

                    {currentItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>
                            <FaCrown size={36} style={{ marginBottom: '1rem', color: '#ddd' }} />
                            <p>No subscriptions found</p>
                        </div>
                    ) : (
                        currentItems.map((sub, idx) => {
                            const statusStyle = getStatusStyle(sub.status);
                            return (
                                <div key={sub.id || idx} className="table-row sub-grid">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img
                                            src={sub.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(sub.user_name || 'U')}&background=ff2d2d&color=fff`}
                                            alt={sub.user_name}
                                            style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                                        />
                                        <span style={{ fontWeight: '600', fontSize: '0.85rem', textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {sub.user_name}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '0.78rem', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub.email}</span>
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{ background: sub.plan === 'Premium' ? '#fef9c3' : '#f3f4f6', color: sub.plan === 'Premium' ? '#854d0e' : '#374151', padding: '4px 12px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '700' }}>
                                            {sub.plan === 'Premium' && '👑 '}{sub.plan || 'N/A'}
                                        </span>
                                    </div>
                                    <span style={{ textAlign: 'center', fontWeight: '700', color: '#ff2d2d' }}>{sub.amount || '$0.00'}</span>
                                    <span style={{ textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>{formatDate(sub.start_date)}</span>
                                    <span style={{ textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>{formatDate(sub.end_date)}</span>
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.color, padding: '4px 12px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '700' }}>
                                            {sub.status || 'Unknown'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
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
        </div>
    );
};

export default SubscriptionManagement;
