import React, { useState, useEffect } from 'react';
import { FaSearch, FaChevronLeft, FaChevronRight, FaDollarSign, FaEye } from 'react-icons/fa';
import { BsChevronDown } from 'react-icons/bs';
import { toast } from 'react-toastify';
import '../css/monetizationmanagement.css';

const MonetizationManagement = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [viewItem, setViewItem] = useState(null);

    const Api = process.env.REACT_APP_BACKEND_URL;

    const getMockData = () => [
        { id: 'TXN-001', user_name: 'Abdullah', email: 'abd@yopmail.com', type: 'Subscription', amount: 9.99, currency: 'USD', date: '2026-03-20T10:00:00Z', status: 'Completed', method: 'Credit Card', avatar: null },
        { id: 'TXN-002', user_name: 'Sara Ahmed', email: 'sara@yopmail.com', type: 'Tip', amount: 5.00, currency: 'USD', date: '2026-03-19T14:30:00Z', status: 'Completed', method: 'PayPal', avatar: null },
        { id: 'TXN-003', user_name: 'Omar Khan', email: 'omar@yopmail.com', type: 'Subscription', amount: 4.99, currency: 'USD', date: '2026-03-18T09:15:00Z', status: 'Failed', method: 'Debit Card', avatar: null },
        { id: 'TXN-004', user_name: 'Fatima Malik', email: 'fatima@yopmail.com', type: 'Purchase', amount: 19.99, currency: 'USD', date: '2026-03-17T16:45:00Z', status: 'Completed', method: 'Apple Pay', avatar: null },
        { id: 'TXN-005', user_name: 'Ali Hassan', email: 'ali@yopmail.com', type: 'Subscription', amount: 9.99, currency: 'USD', date: '2026-03-16T11:20:00Z', status: 'Refunded', method: 'Credit Card', avatar: null },
        { id: 'TXN-006', user_name: 'Zara Imran', email: 'zara@yopmail.com', type: 'Tip', amount: 2.50, currency: 'USD', date: '2026-03-15T08:00:00Z', status: 'Completed', method: 'PayPal', avatar: null },
    ];

    const loadData = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/transactions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('API error');
            const result = await response.json();
            const data = Array.isArray(result.data) ? result.data : Array.isArray(result) ? result : [];
            setTransactions(data.length > 0 ? data : getMockData());
            setLoading(false);
        } catch (error) {
            setTransactions(getMockData());
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const totalRevenue = transactions.filter(t => t.status === 'Completed').reduce((sum, t) => sum + (t.amount || 0), 0);
    const stats = [
        { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, emoji: '💰', color: '#ff2d2d' },
        { label: 'Transactions', value: transactions.length, emoji: '📊', color: '#1d4ed8' },
        { label: 'Completed', value: transactions.filter(t => t.status === 'Completed').length, emoji: '✅', color: '#16a34a' },
        { label: 'Failed/Refunded', value: transactions.filter(t => t.status === 'Failed' || t.status === 'Refunded').length, emoji: '⚠️', color: '#d97706' },
    ];

    const getStatusStyle = (status) => {
        const s = {
            Completed: { bg: '#dcfce7', color: '#166534' },
            Failed: { bg: '#fee2e2', color: '#991b1b' },
            Refunded: { bg: '#fef9c3', color: '#854d0e' },
            Pending: { bg: '#dbeafe', color: '#1e40af' },
        };
        return s[status] || { bg: '#f3f4f6', color: '#6b7280' };
    };

    const getTypeStyle = (type) => {
        const t = {
            Subscription: { bg: '#ede9fe', color: '#5b21b6' },
            Tip: { bg: '#fce7f3', color: '#9d174d' },
            Purchase: { bg: '#dbeafe', color: '#1e40af' },
        };
        return t[type] || { bg: '#f3f4f6', color: '#374151' };
    };

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

    const filtered = transactions.filter(t =>
        (t.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.id || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    if (loading) return <div className="loader-container"><div className="theme-loader"></div></div>;

    return (
        <div className="monetization-container">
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
                        placeholder="Search transactions..."
                        className="search-input-field"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="action-buttons">
                    <button className="all-listing-btn">
                        All Transactions <BsChevronDown size={12} />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="table-card">
                <div className="table-scroll-wrapper">
                    <div className="table-header mn-grid">
                        <span>Transaction ID</span>
                        <span>User</span>
                        <span style={{ textAlign: 'center' }}>Type</span>
                        <span style={{ textAlign: 'center' }}>Amount</span>
                        <span style={{ textAlign: 'center' }}>Method</span>
                        <span style={{ textAlign: 'center' }}>Date</span>
                        <span style={{ textAlign: 'center' }}>Status</span>
                        <span style={{ textAlign: 'center' }}>View</span>
                    </div>

                    {currentItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>
                            <FaDollarSign size={36} style={{ marginBottom: '1rem', color: '#ddd' }} />
                            <p>No transactions found</p>
                        </div>
                    ) : currentItems.map((txn, idx) => {
                        const statusStyle = getStatusStyle(txn.status);
                        const typeStyle = getTypeStyle(txn.type);
                        return (
                            <div key={txn.id || idx} className="table-row mn-grid">
                                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#666', fontWeight: '600' }}>{txn.id}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <img
                                        src={txn.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(txn.user_name || 'U')}&background=ff2d2d&color=fff`}
                                        alt=""
                                        style={{ width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0 }}
                                    />
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '0.82rem', textTransform: 'capitalize' }}>{txn.user_name}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#999' }}>{txn.email}</div>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: typeStyle.bg, color: typeStyle.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700' }}>
                                        {txn.type}
                                    </span>
                                </div>
                                <span style={{ textAlign: 'center', fontWeight: '800', color: '#ff2d2d', fontSize: '0.9rem' }}>
                                    ${(txn.amount || 0).toFixed(2)}
                                </span>
                                <span style={{ textAlign: 'center', fontSize: '0.78rem', color: '#555' }}>{txn.method}</span>
                                <span style={{ textAlign: 'center', fontSize: '0.78rem', color: '#555' }}>{formatDate(txn.date)}</span>
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700' }}>
                                        {txn.status}
                                    </span>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <button className="action-icon-btn view-btn" title="View Details" onClick={() => setViewItem(txn)}>
                                        <FaEye size={12} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Pagination */}
            <div className="pagination-container">
                <button className="pagination-btn" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}><FaChevronLeft size={12} /></button>
                {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                ))}
                <button className="pagination-btn" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages || totalPages === 0}><FaChevronRight size={12} /></button>
            </div>

            {/* View Modal */}
            {viewItem && (
                <div className="modal-overlay-user">
                    <div className="modal-form-user" style={{ maxWidth: '440px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 className="modal-title-user">Transaction Details</h3>
                            <button onClick={() => setViewItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#999' }}>✕</button>
                        </div>
                        <div style={{ background: '#ff2d2d', borderRadius: '14px', padding: '1.5rem', textAlign: 'center', marginBottom: '1.5rem', color: 'white' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: '900' }}>${(viewItem.amount || 0).toFixed(2)}</div>
                            <div style={{ opacity: 0.8, fontSize: '0.85rem', marginTop: '4px' }}>{viewItem.type}</div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {[
                                { label: 'Transaction ID', value: viewItem.id },
                                { label: 'Status', value: viewItem.status },
                                { label: 'User', value: viewItem.user_name },
                                { label: 'Email', value: viewItem.email },
                                { label: 'Method', value: viewItem.method },
                                { label: 'Date', value: formatDate(viewItem.date) },
                            ].map((item, i) => (
                                <div key={i} style={{ background: '#f8f8f8', borderRadius: '10px', padding: '0.75rem 1rem' }}>
                                    <div style={{ fontSize: '0.68rem', color: '#999', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>{item.label}</div>
                                    <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{item.value}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <button onClick={() => setViewItem(null)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#ff2d2d', color: 'white', fontWeight: '700', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MonetizationManagement;
