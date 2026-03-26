import React, { useState, useEffect } from 'react';
import { TbLayoutDashboard } from "react-icons/tb";
import { IoEyeOutline } from "react-icons/io5";
import { ImUsers } from "react-icons/im";
import { IoIosTrendingUp, IoIosTrendingDown } from "react-icons/io";
import { BsThreeDots } from "react-icons/bs";
import '../css/dashboard.css';


const Dashboard = () => {
    const [stats, setStats] = useState([]);
    const [visitorData, setVisitorData] = useState({ labels: [], last_week: [], this_week: [] });
    const [loading, setLoading] = useState(true);

    // Icon mapping function
    const getIcon = (iconName) => {
        const icons = {
            IoEyeOutline: <IoEyeOutline />,
            TbLayoutDashboard: <TbLayoutDashboard />,
            ImUsers: <ImUsers />
        };
        return icons[iconName] || <IoEyeOutline />;
    };

    const Api = process.env.REACT_APP_BACKEND_URL;

    // Fetch initial data
    useEffect(() => {
        const loadData = async () => {
            const token = localStorage.getItem('access_token');
            console.log("token", token);

            try {
                console.log('Fetching from:', `${Api}admin/stats/dashboard`);
                const response = await fetch(`${Api}admin/stats/dashboard`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,

                    },
                });

                const rawData = await response.json();
                console.log('API Response:', rawData);

                // Handle cases where data is nested inside rawData.data or rawData itself
                const data = rawData.data || rawData;

                // Transform data for stats grid with safe fallbacks
                const displayStats = [
                    { label: 'Total Users', value: data.total_users || 0, icon: 'ImUsers', trend: 'up', change: 12 },
                    { label: 'Total Posts', value: data.total_posts || 0, icon: 'TbLayoutDashboard', trend: 'up', change: 8 },
                    { label: 'Creators', value: (data.account_types && data.account_types.creators) || 0, icon: 'IoEyeOutline', trend: 'up', change: 5 },
                    { label: 'Athletes', value: (data.account_types && data.account_types.athletes) || 0, icon: 'IoEyeOutline', trend: 'up', change: 15 },
                    { label: 'Fans', value: (data.account_types && data.account_types.fans) || 0, icon: 'IoEyeOutline', trend: 'down', change: 2 },
                    { label: 'Teams', value: (data.account_types && data.account_types.teams) || 0, icon: 'IoEyeOutline', trend: 'up', change: 4 }
                ];

                setStats(displayStats);
                setVisitorData(data.visitor_analytics || { labels: [], last_week: [], this_week: [] });
                setLoading(false);
            } catch (error) {
                console.error('Error loading dashboard data');
                setLoading(false);
            }
        };

        loadData();
    }, [Api]);

    if (loading) {
        return (
            <div className="loader-container">
                <div className="theme-loader"></div>
            </div>
        );
    }

    const maxVal = Math.max(...(visitorData.last_week || []), ...(visitorData.this_week || []), 10);
    const yAxisLabels = [Math.ceil(maxVal), Math.ceil(maxVal * 0.75), Math.ceil(maxVal * 0.5), Math.ceil(maxVal * 0.25), 0];

    return (
        <div className="dashboard-main-container">
            {/* Stats Row */}
            <div className="dashboard-stats-grid">
                {stats.map((item, i) => (
                    <div key={i} className="stat-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '1.8rem', display: 'flex' }}>{getIcon(item.icon)}</span>
                            <span style={{ fontSize: '1.8rem', fontWeight: '800', marginTop: '0' }}>{item.value.toLocaleString()}</span>
                        </div>
                        <span style={{ fontSize: '1rem', marginTop: '0.5rem', fontWeight: "500" }}>{item.label}</span>
                        <div style={{
                            position: 'absolute',
                            bottom: '8px',
                            right: '28px',
                            fontSize: '1.4rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px'
                        }}>
                            {item.trend === 'up' ? (
                                <IoIosTrendingUp style={{ color: '#4ade80' }} />
                            ) : (
                                <IoIosTrendingDown style={{ color: '#f87171' }} />
                            )}
                            <span style={{
                                fontSize: '0.8rem',
                                fontWeight: '600',
                                color: item.trend === 'up' ? '#4ade80' : '#f87171'
                            }}>
                                {item.change}%
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="dashboard-charts-grid" style={{ gridTemplateColumns: '1fr' }}>
                {/* Visitor Analytics */}
                <div className="chart-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Visitor Analytics</h3>
                        <div style={{ display: 'flex', gap: '20px', fontSize: '0.9rem', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'white' }}></span>
                                <span>Last Week</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'black' }}></span>
                                <span>This Week</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flex: 1, width: '100%', alignItems: 'flex-end', minHeight: '300px' }}>
                        {/* Y-Axis */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            paddingRight: '1.5rem',
                            color: 'white',
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            height: '90%',
                            minWidth: '40px'
                        }}>
                            {yAxisLabels.map((label, idx) => (
                                <span key={idx}>{label}</span>
                            ))}
                        </div>

                        {/* Chart Area */}
                        <div style={{
                            flex: 1,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-end',
                            height: '90%',
                            paddingBottom: '25px',
                            borderLeft: '1px solid rgba(255,255,255,0.1)',
                            borderBottom: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            {visitorData.labels && visitorData.labels.map((label, index) => (
                                <div key={index} style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    height: '100%',
                                    justifyContent: 'flex-end',
                                    width: '100%',
                                    position: 'relative'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        gap: '8px',
                                        height: '100%',
                                        alignItems: 'flex-end',
                                        marginBottom: '10px'
                                    }}>
                                        <div style={{
                                            width: '15px',
                                            height: `${((visitorData.last_week[index] || 0) / maxVal) * 100}%`,
                                            backgroundColor: 'white',
                                            borderRadius: '4px 4px 0 0',
                                            transition: 'height 0.3s ease'
                                        }}></div>
                                        <div style={{
                                            width: '15px',
                                            height: `${((visitorData.this_week[index] || 0) / maxVal) * 100}%`,
                                            backgroundColor: 'black',
                                            borderRadius: '4px 4px 0 0',
                                            transition: 'height 0.3s ease'
                                        }}></div>
                                    </div>
                                    <span style={{
                                        position: 'absolute',
                                        bottom: '-30px',
                                        fontSize: '0.85rem',
                                        fontWeight: '500',
                                        color: 'white'
                                    }}>{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
