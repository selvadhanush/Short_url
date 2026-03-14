import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart3,
    MousePointer2,
    Link as LinkIcon,
    Clock,
    RefreshCcw,
    AlertCircle,
    Search,
    Filter,
    ArrowUpRight,
    Trophy
} from 'lucide-react';
import { getAnalytics } from '../services/api';

const FILTERS = ['All', 'Active', 'Expired'];

export default function AnalyticsTable() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const res = await getAnalytics();
            setData(res.data.data);
        } catch {
            setError('Unable to reach analytics service. Verify your connection.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    if (loading) return (
        <div className="loading-state">
            <RefreshCcw className="animate-spin" size={32} style={{ marginBottom: '1rem', color: 'var(--accent-cyan)' }} />
            <p>Syncing analytics data...</p>
        </div>
    );

    if (error) return (
        <div className="glass-card" style={{ textAlign: 'center', borderColor: 'var(--danger)' }}>
            <AlertCircle size={40} color="var(--danger)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Connection Interrupted</h3>
            <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>{error}</p>
            <button className="btn-shorten" onClick={fetchData} style={{ margin: '0 auto' }}>Retry Sync</button>
        </div>
    );

    if (!data) return null;

    const filtered = data.links.filter((l) => {
        const matchesSearch = l.shortId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            l.originalUrl.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;
        if (filter === 'Expired') return l.isExpired;
        if (filter === 'Active') return !l.isExpired;
        return true;
    });

    return (
        <div className="analytics-page">
            {/* Bento Grid Stats */}
            <div className="dashboard-grid">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bento-stat featured"
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <span className="stat-label">Total Engagement</span>
                            <div className="stat-value">{data.totalClicks.toLocaleString()}</div>
                            <p style={{ color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>+12% from last week</p>
                        </div>
                        <div style={{ background: 'var(--accent-soft)', padding: '12px', borderRadius: '12px' }}>
                            <MousePointer2 color="var(--accent-primary)" size={24} />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bento-stat"
                >
                    <span className="stat-label">Total Links</span>
                    <div className="stat-value">{data.totalLinks}</div>
                    <div style={{ background: 'var(--border-subtle)', height: '4px', borderRadius: '2px', marginTop: '1rem' }}>
                        <div style={{ background: 'var(--accent-primary)', width: '65%', height: '100%', borderRadius: '2px' }} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bento-stat"
                >
                    <span className="stat-label">Expired</span>
                    <div className="stat-value" style={{ color: 'var(--danger)' }}>{data.expiredLinks}</div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-ghost)' }}>Clean up recommended</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bento-stat"
                >
                    <span className="stat-label">Top Performer</span>
                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Trophy size={16} color="var(--warning)" />
                        <span style={{ fontWeight: 600, fontSize: '1.2rem' }}>{data.links[0]?.shortId}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '4px' }}>{data.links[0]?.clicks} clicks</p>
                </motion.div>
            </div>

            {/* Table Header Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4rem', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {FILTERS.map((f) => (
                        <button
                            key={f}
                            className={`nav-link ${filter === f ? 'active' : ''}`}
                            onClick={() => setFilter(f)}
                            style={{ padding: '6px 16px', fontSize: '0.8rem' }}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <div className="input-pill" style={{ minWidth: '300px' }}>
                    <Search size={16} color="var(--text-ghost)" />
                    <input
                        type="text"
                        placeholder="Search IDs or URLs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ fontSize: '0.85rem' }}
                    />
                </div>
            </div>

            {/* Premium Table */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="premium-table-container"
            >
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Link ID</th>
                            <th>Destination</th>
                            <th>Engagement</th>
                            <th>Expiry</th>
                            <th>Status</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {filtered.map((link) => (
                                <motion.tr
                                    key={link.shortId}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <td style={{ fontWeight: 600, color: 'var(--text-pure)' }}>{link.shortId}</td>
                                    <td style={{ color: 'var(--text-dim)', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {link.originalUrl}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <MousePointer2 size={12} />
                                            {link.clicks}
                                        </div>
                                    </td>
                                    <td>{link.expireAt ? new Date(link.expireAt).toLocaleDateString() : 'Never'}</td>
                                    <td>
                                        <span className={`badge ${link.isExpired ? 'badge-expired' : 'badge-active'}`}>
                                            {link.isExpired ? 'Expired' : 'Active'}
                                        </span>
                                    </td>
                                    <td>
                                        <a href={link.shortUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cyan)' }}>
                                            <ArrowUpRight size={18} />
                                        </a>
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-ghost)' }}>
                        <Filter size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                        <p>No results found for your selection.</p>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
