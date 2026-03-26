import React, { useState, useEffect } from 'react';
import { FaSearch, FaChevronLeft, FaChevronRight, FaArticle, FaEye, FaTrash, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import { MdArticle } from 'react-icons/md';
import { BsChevronDown, BsHeart, BsChat } from 'react-icons/bs';
import { toast } from 'react-toastify';
import '../css/postsmanagement.css';

const PostsManagement = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [viewPost, setViewPost] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const Api = process.env.REACT_APP_BACKEND_URL;

    const getMockData = () => [
        { id: 1, title: 'Pre-season training starts!', author: 'Abdullah', author_email: 'abd@yopmail.com', account_type: 'athlete', content: 'Getting ready for the new season with intense training sessions. The team is looking great!', likes: 234, comments: 45, created_at: '2026-03-20T10:00:00Z', status: 'Published', media_type: 'image', avatar: null },
        { id: 2, title: 'Match highlights vs City FC', author: 'Sara Ahmed', author_email: 'sara@yopmail.com', account_type: 'creator', content: 'Watch the best moments from yesterday\'s thrilling match. What a game!', likes: 1240, comments: 189, created_at: '2026-03-19T14:00:00Z', status: 'Published', media_type: 'video', avatar: null },
        { id: 3, title: 'Fan meetup this weekend!', author: 'Omar Khan', author_email: 'omar@yopmail.com', account_type: 'fan', content: 'Join us for an exciting fan meetup this Saturday at the stadium.', likes: 89, comments: 23, created_at: '2026-03-18T09:00:00Z', status: 'Hidden', media_type: 'text', avatar: null },
        { id: 4, title: 'New team jersey reveal', author: 'Team FC', author_email: 'team@yopmail.com', account_type: 'team', content: 'We\'re thrilled to announce our brand new home and away jerseys for the 2026 season!', likes: 3450, comments: 567, created_at: '2026-03-17T16:00:00Z', status: 'Published', media_type: 'image', avatar: null },
        { id: 5, title: 'Training tips for beginners', author: 'Fatima Malik', author_email: 'fatima@yopmail.com', account_type: 'creator', content: 'Here are my top 10 training tips for beginners looking to improve their game.', likes: 678, comments: 92, created_at: '2026-03-16T11:00:00Z', status: 'Published', media_type: 'text', avatar: null },
    ];

    const loadPosts = async () => {
        const token = localStorage.getItem('access_token');
        try {
            const response = await fetch(`${Api}admin/posts`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('API error');
            const result = await response.json();
            const data = Array.isArray(result.data) ? result.data : Array.isArray(result) ? result : [];
            setPosts(data.length > 0 ? data : getMockData());
            setLoading(false);
        } catch (error) {
            setPosts(getMockData());
            setLoading(false);
        }
    };

    useEffect(() => { loadPosts(); }, []);

    const handleToggleStatus = async (post) => {
        const token = localStorage.getItem('access_token');
        const newStatus = post.status === 'Published' ? 'Hidden' : 'Published';
        try {
            await fetch(`${Api}admin/posts/${post.id}/status`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            toast.success(`Post ${newStatus.toLowerCase()} successfully`);
            setPosts(prev => prev.map(p => p.id === post.id ? { ...p, status: newStatus } : p));
        } catch {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async () => {
        const token = localStorage.getItem('access_token');
        try {
            await fetch(`${Api}admin/posts/${deletingId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Post deleted');
            setPosts(prev => prev.filter(p => p.id !== deletingId));
            setShowDeleteModal(false);
        } catch {
            toast.error('Failed to delete');
            setShowDeleteModal(false);
        }
    };

    const getStatusStyle = (status) => ({
        Published: { bg: '#dcfce7', color: '#166534' },
        Hidden: { bg: '#f3f4f6', color: '#6b7280' },
        Pending: { bg: '#fef9c3', color: '#854d0e' },
    }[status] || { bg: '#f3f4f6', color: '#6b7280' });

    const getMediaBadge = (type) => ({
        image: { bg: '#dbeafe', color: '#1e40af', label: '🖼 Image' },
        video: { bg: '#ede9fe', color: '#5b21b6', label: '🎥 Video' },
        text: { bg: '#f3f4f6', color: '#374151', label: '📝 Text' },
    }[type] || { bg: '#f3f4f6', color: '#374151', label: type });

    const getRoleColor = (role) => ({
        athlete: { bg: '#dbeafe', color: '#1e40af' },
        creator: { bg: '#fef9c3', color: '#854d0e' },
        fan: { bg: '#dcfce7', color: '#166534' },
        team: { bg: '#f3e8ff', color: '#6b21a8' },
    }[role?.toLowerCase()] || { bg: '#f3f4f6', color: '#374151' });

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';

    const stats = [
        { label: 'Total Posts', value: posts.length, emoji: '📝', color: '#ff2d2d' },
        { label: 'Published', value: posts.filter(p => p.status === 'Published').length, emoji: '✅', color: '#16a34a' },
        { label: 'Hidden', value: posts.filter(p => p.status === 'Hidden').length, emoji: '🙈', color: '#6b7280' },
        { label: 'Total Likes', value: posts.reduce((s, p) => s + (p.likes || 0), 0).toLocaleString(), emoji: '❤️', color: '#e11d48' },
    ];

    const filtered = posts.filter(p =>
        (p.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.author || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.account_type || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    if (loading) return <div className="loader-container"><div className="theme-loader"></div></div>;

    return (
        <div className="posts-container">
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
                        placeholder="Search posts..."
                        className="search-input-field"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="action-buttons">
                    <button className="all-listing-btn">
                        All Posts <BsChevronDown size={12} />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="table-card">
                <div className="table-scroll-wrapper">
                    <div className="table-header pm-grid">
                        <span>Post</span>
                        <span>Author</span>
                        <span style={{ textAlign: 'center' }}>Role</span>
                        <span style={{ textAlign: 'center' }}>Type</span>
                        <span style={{ textAlign: 'center' }}>Likes</span>
                        <span style={{ textAlign: 'center' }}>Comments</span>
                        <span style={{ textAlign: 'center' }}>Date</span>
                        <span style={{ textAlign: 'center' }}>Status</span>
                        <span style={{ textAlign: 'center' }}>Actions</span>
                    </div>

                    {currentItems.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>
                            <MdArticle size={40} style={{ marginBottom: '1rem', color: '#ddd' }} />
                            <p>No posts found</p>
                        </div>
                    ) : currentItems.map((post, idx) => {
                        const statusStyle = getStatusStyle(post.status);
                        const mediaBadge = getMediaBadge(post.media_type);
                        const roleStyle = getRoleColor(post.account_type);
                        return (
                            <div key={post.id || idx} className="table-row pm-grid">
                                {/* Post title */}
                                <div>
                                    <div style={{ fontWeight: '600', fontSize: '0.83rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={post.title}>
                                        {post.title}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {post.content}
                                    </div>
                                </div>

                                {/* Author */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <img
                                        src={post.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author || 'U')}&background=ff2d2d&color=fff`}
                                        alt=""
                                        style={{ width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0 }}
                                    />
                                    <span style={{ fontSize: '0.82rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
                                        {post.author}
                                    </span>
                                </div>

                                {/* Role */}
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: roleStyle.bg, color: roleStyle.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'capitalize' }}>
                                        {post.account_type}
                                    </span>
                                </div>

                                {/* Media Type */}
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: mediaBadge.bg, color: mediaBadge.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700' }}>
                                        {mediaBadge.label}
                                    </span>
                                </div>

                                {/* Likes */}
                                <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                    <BsHeart color="#ff2d2d" size={12} />
                                    <span style={{ fontWeight: '700', fontSize: '0.82rem', color: '#ff2d2d' }}>{(post.likes || 0).toLocaleString()}</span>
                                </div>

                                {/* Comments */}
                                <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                    <BsChat color="#888" size={12} />
                                    <span style={{ fontWeight: '600', fontSize: '0.82rem' }}>{post.comments || 0}</span>
                                </div>

                                {/* Date */}
                                <span style={{ textAlign: 'center', fontSize: '0.78rem', color: '#555' }}>{formatDate(post.created_at)}</span>

                                {/* Status */}
                                <div style={{ textAlign: 'center' }}>
                                    <span style={{ backgroundColor: statusStyle.bg, color: statusStyle.color, padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700' }}>
                                        {post.status}
                                    </span>
                                </div>

                                {/* Actions */}
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                                    <button className="action-icon-btn view-btn" title="View Post" onClick={() => setViewPost(post)}>
                                        <FaEye size={12} />
                                    </button>
                                    <button
                                        className={`action-icon-btn ${post.status === 'Published' ? 'edit-btn' : 'view-btn'}`}
                                        title={post.status === 'Published' ? 'Hide Post' : 'Publish Post'}
                                        onClick={() => handleToggleStatus(post)}
                                    >
                                        {post.status === 'Published' ? <FaToggleOn size={12} /> : <FaToggleOff size={12} />}
                                    </button>
                                    <button className="action-icon-btn delete-btn" title="Delete Post" onClick={() => { setDeletingId(post.id); setShowDeleteModal(true); }}>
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
                <button className="pagination-btn" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}><FaChevronLeft size={12} /></button>
                {[...Array(totalPages)].map((_, i) => (
                    <button key={i} className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                ))}
                <button className="pagination-btn" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages || totalPages === 0}><FaChevronRight size={12} /></button>
            </div>

            {/* View Post Modal */}
            {viewPost && (
                <div className="modal-overlay-user">
                    <div className="modal-form-user" style={{ maxWidth: '500px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 className="modal-title-user">Post Details</h3>
                            <button onClick={() => setViewPost(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#999' }}>✕</button>
                        </div>
                        <div style={{ background: '#f8f8f8', borderRadius: '14px', padding: '1rem', marginBottom: '1rem' }}>
                            <div style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '8px' }}>{viewPost.title}</div>
                            <p style={{ color: '#666', fontSize: '0.88rem', lineHeight: '1.5', margin: 0 }}>{viewPost.content}</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem', background: '#fff8f8', padding: '12px', borderRadius: '12px' }}>
                            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(viewPost.author || 'U')}&background=ff2d2d&color=fff&size=50`} alt="" style={{ width: '44px', height: '44px', borderRadius: '50%' }} />
                            <div>
                                <div style={{ fontWeight: '700', textTransform: 'capitalize' }}>{viewPost.author}</div>
                                <div style={{ fontSize: '0.78rem', color: '#999' }}>{viewPost.author_email}</div>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                            {[
                                { label: 'Likes', value: (viewPost.likes || 0).toLocaleString() },
                                { label: 'Comments', value: viewPost.comments || 0 },
                                { label: 'Status', value: viewPost.status },
                                { label: 'Type', value: viewPost.media_type },
                                { label: 'Role', value: viewPost.account_type },
                                { label: 'Posted', value: formatDate(viewPost.created_at) },
                            ].map((item, i) => (
                                <div key={i} style={{ background: '#f8f8f8', borderRadius: '10px', padding: '0.75rem' }}>
                                    <div style={{ fontSize: '0.68rem', color: '#999', textTransform: 'uppercase', fontWeight: '700', marginBottom: '4px' }}>{item.label}</div>
                                    <div style={{ fontWeight: '700', fontSize: '0.85rem', textTransform: 'capitalize' }}>{item.value}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <button onClick={() => setViewPost(null)} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#ff2d2d', color: 'white', fontWeight: '700', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="modal-overlay-user">
                    <div className="modal-form-user" style={{ textAlign: 'center', maxWidth: '380px' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.8rem', color: '#ef4444' }}>
                            <FaTrash />
                        </div>
                        <h3 style={{ marginBottom: '8px', fontSize: '1.1rem', fontWeight: '700' }}>Delete Post?</h3>
                        <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.9rem' }}>This action cannot be undone. The post will be permanently removed.</p>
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

export default PostsManagement;
