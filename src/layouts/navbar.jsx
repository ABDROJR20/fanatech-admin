import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import '../css/navbar.css';
import { FaChevronDown, FaSearch } from "react-icons/fa";
import { MdLogout } from "react-icons/md";
import { useSearch } from '../context/SearchContext';
import { useNavigate } from "react-router-dom";
import '../css/modal.css';

const Navbar = ({ toggleSidebar }) => {
    const { handleSearch } = useSearch();
    const [inputValue, setInputValue] = useState('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [userName, setUserName] = useState('Admin');
    const location = useLocation();
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const storedName = localStorage.getItem('first_name');
        setUserName(storedName);
        // console.log(storedName);
    }, []);
    const getPageTitle = (pathname) => {
        switch (pathname) {
            case '/dashboard':
                return 'Dashboard';
            case '/users-management':
                return 'User Management';
            case '/content-management':
                return 'Content Management';
            case '/subscription-management':
                return 'Subscription Management';
            case '/reported-comments':
                return 'Reported Comments';
            case '/monetization-management':
                return 'Monetization Management';
            case '/posts-management':
                return 'Posts Management';
            default:
                return 'Dashboard';
        }
    };

    const onInputChange = (e) => {
        const val = e.target.value;
        setInputValue(val);
        handleSearch(val);
    };

    const handleLogoutClick = () => {
        setIsProfileOpen(false);
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('id');
        localStorage.removeItem('first_name');
        setShowLogoutModal(false);
        navigate("/");
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);


    return (
        <>
            <header className="navbar">
                <div className="navbar-left" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <button
                        className="mobile-menu-btn"
                        onClick={toggleSidebar}
                        aria-label="Toggle Sidebar"
                    >
                        ☰
                    </button>
                    <h1 className="page-title">{getPageTitle(location.pathname)}</h1>
                </div>
                <div className="navbar-right">
                    <div className={`search-container ${isSearchOpen ? 'expanded' : ''}`}>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={inputValue}
                            onChange={onInputChange}
                            className="search-input"
                        />
                        <button className="search-btn" onClick={() => setIsSearchOpen(!isSearchOpen)}>
                            <span className='dashboard-search-btn'><FaSearch /></span>
                        </button>
                    </div>

                    <div style={{ position: 'relative' }} ref={dropdownRef}>
                        <button
                            className="user-profile-btn"
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                        >
                            <img
                                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                alt="User"
                                className="profile-avatar"
                            />
                            <span className="profile-name">{userName}</span>
                            <span className="dropdown-icon"><FaChevronDown /></span>
                        </button>

                        {isProfileOpen && (
                            <div style={{
                                position: 'absolute',
                                top: '120%',
                                right: '0',
                                backgroundColor: 'white',
                                borderRadius: '12px',
                                boxShadow: '0 5px 20px rgba(0,0,0,0.15)',
                                padding: '8px',
                                minWidth: '150px',
                                zIndex: 100
                            }}>
                                <button
                                    onClick={handleLogoutClick}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        width: '100%',
                                        padding: '10px 12px',
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#ef4444',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        borderRadius: '8px',
                                        fontSize: '0.9rem',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseOver={(e) => e.target.style.backgroundColor = '#fef2f2'}
                                    onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                                >
                                    <MdLogout /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            backgroundColor: '#fef2f2',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '1rem',
                            color: '#ef4444',
                            fontSize: '1.8rem'
                        }}>
                            <MdLogout />
                        </div>
                        <h3 className="modal-title" style={{ marginBottom: '10px' }}>Confirm Logout</h3>
                        <p style={{ color: '#666', marginBottom: '20px' }}>
                            Are you sure you want to log out of your account?
                        </p>
                        <div className="modal-actions" style={{ justifyContent: 'center', marginTop: '1rem', width: '100%' }}>
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="btn-secondary"
                                style={{ width: '120px' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmLogout}
                                className="btn-primary"
                                style={{ backgroundColor: '#ef4444', width: '120px', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)' }}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
