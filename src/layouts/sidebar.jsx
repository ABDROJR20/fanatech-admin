import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IoMdClose } from "react-icons/io";
import { MdDashboard, MdPeople, MdWorkspacePremium, MdFlag, MdAttachMoney, MdArticle } from "react-icons/md";

import '../css/sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        {
            title: 'Dashboard',
            path: '/dashboard',
            icon: <MdDashboard size={20} />
        },
        {
            title: 'User Management',
            path: '/users-management',
            icon: <MdPeople size={20} />
        },
        {
            title: 'Subscription Management',
            path: '/subscription-management',
            icon: <MdWorkspacePremium size={20} />
        },
        {
            title: 'Reported Comments',
            path: '/reported-comments',
            icon: <MdFlag size={20} />
        },
        {
            title: 'Monetization Management',
            path: '/monetization-management',
            icon: <MdAttachMoney size={20} />
        },
        {
            title: 'Posts Management',
            path: '/posts-management',
            icon: <MdArticle size={20} />
        },
    ];

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="logo-circle">F</div>
                    <h2 className="logo-text">Fanatech</h2>
                </div>
                {/* Close Button for Mobile */}
                <div className="sidebar-close-btn" onClick={toggleSidebar}>
                    <IoMdClose size={24} />
                </div>
            </div>
            <nav className="sidebar-nav">
                <ul>
                    {menuItems.map((item, index) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <li
                                key={index}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                                data-tooltip={item.title}
                                onClick={() => {
                                    navigate(item.path);
                                    if (window.innerWidth <= 1024) {
                                        toggleSidebar();
                                    }
                                }}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span className="nav-title">{item.title}</span>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;