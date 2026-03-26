import React, { useState, useEffect } from 'react';
import { useSearch } from '../context/SearchContext';
import { FaSearch, FaChevronLeft, FaChevronRight, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { BsChevronDown } from "react-icons/bs";
import '../css/usermanagement.css';
import { toast } from 'react-toastify';

const UserManagement = () => {
    const { searchQuery } = useSearch();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewUser, setViewUser] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingUserId, setDeletingUserId] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'fan',
        status: 'Active'
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const Api = process.env.REACT_APP_BACKEND_URL;

    const loadUsers = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            setUsers(result.data || []);
            setLoading(false);
        } catch (error) {
            console.error('Error loading users:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, [Api]);

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const getSubscriptionStatus = (user) => {
        if (user.is_premium) return 'Paid';
        return 'Free';
    };

    const getRoleColor = (role) => {
        const colors = {
            admin: { bg: '#fee2e2', color: '#991b1b' },
            creator: { bg: '#fef9c3', color: '#854d0e' },
            athlete: { bg: '#dbeafe', color: '#1e40af' },
            fan: { bg: '#dcfce7', color: '#166534' },
            team: { bg: '#f3e8ff', color: '#6b21a8' },
        };
        const key = (role || 'fan').toLowerCase();
        return colors[key] || { bg: '#f3f4f6', color: '#374151' };
    };

    // Handlers
    const handleView = (user) => {
        setViewUser(user);
        setShowViewModal(true);
    };

    const handleEditOpen = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.user_name || '',
            email: user.email || '',
            role: user.account_type || 'fan',
            status: user.is_active ? 'Active' : 'Inactive'
        });
        setShowEditModal(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/users/${editingUser.user_id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            const result = await response.json();
            if (result.success || response.ok) {
                toast.success('User updated successfully');
                setShowEditModal(false);
                loadUsers();
            } else {
                toast.error(result.message || 'Update failed');
            }
        } catch (error) {
            console.error('Error updating user:', error);
            toast.error('Failed to update user');
        }
    };

    const handleDeleteConfirm = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const res = await fetch(`${Api}admin/users/${deletingUserId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await res.json();
            toast.success(result.message || 'User deleted');
            setShowDeleteModal(false);
            loadUsers();
        } catch (error) {
            toast.error('Internal Server Error');
        }
    };

    const filteredUsers = (users || []).filter(user =>
        (user.user_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.account_type || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) {
        return (
            <div className="loader-container">
                <div className="theme-loader"></div>
            </div>
        );
    }

    return (
        <div className="user-management-container">
            {/* Control Bar */}
            <div className="control-bar">
                <div className="search-wrapper">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="search-input-field"
                        value={searchQuery}
                        readOnly
                    />
                </div>
                <div className="action-buttons">
                    <button className="all-listing-btn">
                        All Users <BsChevronDown size={12} />
                    </button>
                </div>
            </div>

            {/* Table Card */}
            <div className="table-card">
                <div className="table-scroll-wrapper">
                    {/* Header */}
                    <div className="table-header um-grid">
                        <span>User</span>
                        <span>Email</span>
                        <span>Role</span>
                        <span style={{ textAlign: 'center' }}>Date of Joining</span>
                        <span style={{ textAlign: 'center' }}>Subscription</span>
                        <span style={{ textAlign: 'center' }}>Action</span>
                    </div>

                    {/* Rows */}
                    {currentItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>No users found.</div>
                    ) : (
                        currentItems.map((user) => {
                            const roleStyle = getRoleColor(user.account_type);
                            const subStatus = getSubscriptionStatus(user);
                            return (
                                <div key={user.user_id} className="table-row um-grid" style={{ alignItems: 'center' }}>
                                    {/* User */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img
                                            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.user_name || 'U')}&background=ff2d2d&color=fff`}
                                            alt={user.user_name}
                                            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                                        />
                                        <span style={{
                                            fontWeight: '600',
                                            fontSize: '0.85rem',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            textTransform: 'capitalize'
                                        }}>
                                            {user.user_name || 'N/A'}
                                        </span>
                                    </div>

                                    {/* Email */}
                                    <span style={{ fontSize: '0.78rem', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {user.email || 'N/A'}
                                    </span>

                                    {/* Role */}
                                    <div>
                                        <span style={{
                                            backgroundColor: roleStyle.bg,
                                            color: roleStyle.color,
                                            padding: '4px 10px',
                                            borderRadius: '20px',
                                            fontSize: '0.72rem',
                                            fontWeight: '700',
                                            textTransform: 'capitalize',
                                        }}>
                                            {user.account_type || 'N/A'}
                                        </span>
                                    </div>

                                    {/* Date of Joining */}
                                    <span style={{ textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>
                                        {formatDate(user.created_at)}
                                    </span>

                                    {/* Subscription Status */}
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{
                                            backgroundColor: subStatus === 'Paid' ? '#dbeafe' : '#f3f4f6',
                                            color: subStatus === 'Paid' ? '#1d4ed8' : '#6b7280',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.72rem',
                                            fontWeight: '700',
                                        }}>
                                            {subStatus}
                                        </span>
                                    </div>

                                    {/* Action */}
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                        <button
                                            title="View"
                                            className="action-icon-btn view-btn"
                                            onClick={() => handleView(user)}
                                        >
                                            <FaEye size={13} />
                                        </button>
                                        <button
                                            title="Edit"
                                            className="action-icon-btn edit-btn"
                                            onClick={() => handleEditOpen(user)}
                                        >
                                            <FaEdit size={13} />
                                        </button>
                                        <button
                                            title="Delete"
                                            className="action-icon-btn delete-btn"
                                            onClick={() => {
                                                setDeletingUserId(user.user_id);
                                                setShowDeleteModal(true);
                                            }}
                                        >
                                            <FaTrash size={13} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Pagination */}
            <div className="pagination-container">
                <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                >
                    <FaChevronLeft size={12} />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                    <button
                        key={i}
                        onClick={() => paginate(i + 1)}
                        className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`}
                    >
                        {i + 1}
                    </button>
                ))}
                <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="pagination-btn"
                >
                    <FaChevronRight size={12} />
                </button>
            </div>

            {/* View Modal */}
            {showViewModal && viewUser && (
                <div className="modal-overlay-user">
                    <div className="modal-form-user" style={{ maxWidth: '480px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 className="modal-title-user">User Details</h3>
                            <button onClick={() => setShowViewModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#999' }}>✕</button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                            <img
                                src={viewUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(viewUser.user_name || 'U')}&background=ff2d2d&color=fff&size=80`}
                                alt={viewUser.user_name}
                                style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '1.1rem', textTransform: 'capitalize' }}>{viewUser.user_name}</div>
                                <div style={{ color: '#666', fontSize: '0.85rem' }}>{viewUser.email}</div>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {[
                                { label: 'Role', value: viewUser.account_type },
                                { label: 'Status', value: viewUser.is_active ? 'Active' : 'Inactive' },
                                { label: 'Subscription', value: getSubscriptionStatus(viewUser) },
                                { label: 'Date of Joining', value: formatDate(viewUser.created_at) },
                                { label: 'Followers', value: viewUser.followers_count || 0 },
                                { label: 'Following', value: viewUser.following_count || 0 },
                                { label: 'Posts', value: viewUser.total_posts || 0 },
                                { label: 'Score', value: viewUser.user_score ?? '--' },
                            ].map((item, i) => (
                                <div key={i} style={{ background: '#f8f8f8', borderRadius: '10px', padding: '0.75rem 1rem' }}>
                                    <div style={{ fontSize: '0.72rem', color: '#999', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>{item.label}</div>
                                    <div style={{ fontWeight: '600', fontSize: '0.9rem', textTransform: 'capitalize' }}>{item.value}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <button onClick={() => setShowViewModal(false)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#ff2d2d', color: 'white', fontWeight: '700', cursor: 'pointer' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && editingUser && (
                <div className="modal-overlay-user">
                    <form onSubmit={handleEditSubmit} className="modal-form-user">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 className="modal-title-user">Edit User</h3>
                            <button type="button" onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#999' }}>✕</button>
                        </div>
                        <div className="form-grid-user">
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#555', marginBottom: '6px' }}>Name</label>
                                <input
                                    placeholder="Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="form-input-user"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#555', marginBottom: '6px' }}>Email</label>
                                <input
                                    placeholder="Email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="form-input-user"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#555', marginBottom: '6px' }}>Role</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="form-input-user"
                                >
                                    <option value="admin">Admin</option>
                                    <option value="creator">Creator</option>
                                    <option value="athlete">Athlete</option>
                                    <option value="fan">Fan</option>
                                    <option value="team">Team</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#555', marginBottom: '6px' }}>Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="form-input-user"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>
                        </div>
                        <div className="modal-footer-user">
                            <button type="button" onClick={() => setShowEditModal(false)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #ddd', background: 'transparent', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
                            <button type="submit" style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#ff2d2d', color: 'white', cursor: 'pointer', fontWeight: '700' }}>Update</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="modal-overlay-user">
                    <div className="modal-form-user" style={{ textAlign: 'center', maxWidth: '380px' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.8rem', color: '#ef4444' }}>
                            <FaTrash />
                        </div>
                        <h3 style={{ marginBottom: '8px', fontSize: '1.1rem', fontWeight: '700' }}>Delete User?</h3>
                        <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.9rem' }}>This action cannot be undone. Are you sure you want to delete this user?</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button onClick={() => setShowDeleteModal(false)} style={{ padding: '10px 24px', borderRadius: '8px', border: '1px solid #ddd', background: 'transparent', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
                            <button onClick={handleDeleteConfirm} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#ef4444', color: 'white', cursor: 'pointer', fontWeight: '700' }}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;
