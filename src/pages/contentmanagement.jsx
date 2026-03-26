import React, { useState, useEffect } from 'react';
import { FaSearch, FaEllipsisV, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { BsChevronDown } from "react-icons/bs";
import '../css/contentmanagement.css';
import { toast } from 'react-toastify';

const ContentManagement = () => {
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingContent, setEditingContent] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null); // Track which row's menu is open

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [contentPerPage] = useState(10); // Show 7 items per page to match UserManagement

    const [formData, setFormData] = useState({
        title: '',
        type: 'Article',
        author: '',
        status: 'Draft'
    });

    const Api = process.env.REACT_APP_BACKEND_URL;
    const loadContents = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/content `, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            // Accessing the 'data' array from the response
            setContents(result.data || []);
            // console.log(result.data);
            setLoading(false);
        } catch (error) {
            console.error('Error loading contents:', error);
            setLoading(false);
        }
    };

    // Load contents data
    useEffect(() => {
        loadContents();

        // Close menu on click outside
        const handleClickOutside = () => setActiveMenu(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [Api]);

    // Subscribe to real-time updates


    // Handle form submission
    const handleSubmit = (e) => {


    };

    const handleEdit = (content) => {
        setEditingContent(content);
        setFormData({
            title: content.title,
            type: content.type,
            author: content.author,
            status: content.status
        });
        setShowAddForm(true);
    };

    const handleDelete = async (post_id) => {
        // if (!window.confirm('Are you sure you want to delete this content?')) {
        //     return;
        // }

        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/posts/${post_id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result) {
                toast.success(result.message || "Content deleted successfully");
                loadContents(); // Refresh list
            } else {
                toast.error(result.message || "Failed to delete content");
            }
        } catch (error) {
            console.error('Error deleting content:', error);
            toast.error("Internal Server Error");
        }
    };

    const handleCancel = () => {
        setShowAddForm(false);
        setEditingContent(null);
        setFormData({ title: '', type: 'Article', author: '', status: 'Draft' });
    };

    // Pagination Logic
    const indexOfLastItem = currentPage * contentPerPage;
    const indexOfFirstItem = indexOfLastItem - contentPerPage;
    const currentItems = contents.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(contents.length / contentPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) {
        return (
            <div className="loader-container">
                <div className="theme-loader"></div>
            </div>
        );
    }

    return (
        <div className="content-management-container">
            {/* Control Bar */}
            <div className="control-bar">
                <div className="search-wrapper">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search Content"
                        className="search-input-field"
                    />
                </div>
                <div className="action-buttons">
                    <button className="all-content-btn">
                        All Content <BsChevronDown size={12} />
                    </button>
                </div>
            </div>

            {/* Add/Edit Form Modal */}
            {showAddForm && (
                <div className="modal-overlay-content">
                    <form onSubmit={handleSubmit} className="modal-form-content">
                        <h3 className="modal-title-content">
                            {editingContent ? 'Edit Content' : 'Create New Content'}
                        </h3>
                        <div className="form-grid-content">
                            <input
                                placeholder="Title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                className="form-input-content"
                            />
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                className="form-input-content"
                            >
                                <option value="Article">Article</option>
                                <option value="Report">Report</option>
                                <option value="Video">Video</option>
                                <option value="PDF">PDF</option>
                            </select>
                            <input
                                placeholder="Author"
                                value={formData.author}
                                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                required
                                className="form-input-content"
                            />
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="form-input-content"
                            >
                                <option value="Draft">Draft</option>
                                <option value="Published">Published</option>
                                <option value="Archived">Archived</option>
                            </select>
                        </div>
                        <div className="modal-footer-content">
                            <button type="button" onClick={handleCancel} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #ddd', background: 'transparent', cursor: 'pointer' }}>Cancel</button>
                            <button type="submit" style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#ff2d2d', color: 'white', cursor: 'pointer' }}>{editingContent ? 'Update' : 'Create'}</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Table Card */}
            <div className="table-card">
                {/* Horizontal Scroll Wrapper */}
                <div className="table-scroll-wrapper">

                    {/* Header */}
                    <div className="table-header">
                        <span>User</span>
                        <span>Email</span>
                        <span style={{ textAlign: 'center' }}>Post</span>
                        <span style={{ textAlign: 'center' }}>Views</span>
                        <span style={{ textAlign: 'center' }}>Like</span>
                        <span style={{ textAlign: 'center' }}>Created At</span>
                        <span style={{ textAlign: 'center' }}>Action</span>
                    </div>

                    {/* Rows */}
                    {currentItems.map((content, index) => {
                        const rowId = content.id || content._id || `row-${index}`;
                        return (
                            <div key={rowId} className="table-row" style={{ alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                    <img
                                        src={content.avatar || `https://ui-avatars.com/api/?name=${content.user_name}&background=ff2d2d&color=fff`}
                                        alt=""
                                        style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                    <span style={{
                                        textTransform: 'uppercase',
                                        fontWeight: '600',
                                        fontSize: '0.8rem',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        {content.user_name}
                                    </span>
                                </div>
                                <span style={{ fontSize: '0.8rem', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{content.email || 'N/A'}</span>
                                <span style={{ textAlign: 'center', fontWeight: '600', fontSize: '0.8rem' }}>{content.post_caption || 0}</span>
                                <span style={{ textAlign: 'center', fontWeight: '600', fontSize: '0.8rem' }}>{content.views || 0}</span>
                                <span style={{ textAlign: 'center', fontWeight: '600', fontSize: '0.8rem' }}>{content.likes || 0}</span>
                                <span style={{ textAlign: 'center', fontWeight: '500', fontSize: '0.75rem', color: '#666' }}>
                                    {content.created_at ? new Date(content.created_at).toLocaleDateString() : 'N/A'}
                                </span>
                                <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
                                    <div
                                        style={{ cursor: 'pointer', padding: '8px' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMenu(activeMenu === rowId ? null : rowId);
                                        }}
                                    >
                                        <FaEllipsisV color="#999" size={12} />
                                    </div>

                                    {activeMenu === rowId && (
                                        <div className="action-dropdown shadow-lg">
                                            <button
                                                className="action-item edit"
                                                onClick={() => {
                                                    handleEdit(content);
                                                    setActiveMenu(null);
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="action-item delete"
                                                onClick={() => {
                                                    handleDelete(content.post_id);
                                                    setActiveMenu(null);
                                                }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Pagination Controls */}
            <div className="pagination-container">
                <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    style={{
                        padding: '8px 12px',
                        border: 'none',
                        backgroundColor: currentPage === 1 ? 'rgba(255,255,255,0.5)' : 'white',
                        borderRadius: '8px',
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                        color: currentPage === 1 ? '#999' : '#333',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <FaChevronLeft size={12} />
                </button>

                {[...Array(totalPages)].map((_, i) => (
                    <button
                        key={i}
                        onClick={() => paginate(i + 1)}
                        style={{
                            padding: '8px 14px',
                            border: 'none',
                            backgroundColor: currentPage === i + 1 ? '#ff2d2d' : 'white',
                            color: currentPage === i + 1 ? 'white' : '#333',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                    >
                        {i + 1}
                    </button>
                ))}

                <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    style={{
                        padding: '8px 12px',
                        border: 'none',
                        backgroundColor: currentPage === totalPages ? 'rgba(255,255,255,0.5)' : 'white',
                        borderRadius: '8px',
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                        color: currentPage === totalPages ? '#999' : '#333',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <FaChevronRight size={12} />
                </button>
            </div>
        </div>
    );
};

export default ContentManagement;
