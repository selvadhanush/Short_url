import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Layout, Calendar, ChevronRight, X, AlertCircle, Loader2 } from 'lucide-react';
import { shortenUrl } from '../services/api';

const EXPIRY_PRESETS = [
    { label: '1 Day', hours: 24 },
    { label: '7 Days', hours: 24 * 7 },
    { label: '30 Days', hours: 24 * 30 },
    { label: 'Custom', hours: null },
];

function addHours(h) {
    const d = new Date();
    d.setHours(d.getHours() + h);
    return d.toISOString().slice(0, 16);
}

export default function UrlForm({ onResult }) {
    const [form, setForm] = useState({ originalUrl: '', customUrl: '', expireAt: '' });
    const [expiryMode, setExpiryMode] = useState('none');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const applyPreset = (preset) => {
        if (preset.hours === null) {
            setExpiryMode('Custom');
            setForm({ ...form, expireAt: '' });
        } else {
            setExpiryMode(preset.label);
            setForm({ ...form, expireAt: addHours(preset.hours) });
        }
    };

    const clearExpiry = () => {
        setExpiryMode('none');
        setForm({ ...form, expireAt: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.originalUrl) return setError('A destination URL is required.');

        try {
            setLoading(true);
            setError('');
            const payload = { originalUrl: form.originalUrl };
            if (form.customUrl.trim()) payload.customUrl = form.customUrl.trim();
            if (form.expireAt) payload.expireAt = new Date(form.expireAt).toISOString();

            const { data } = await shortenUrl(payload);
            onResult(data.data, data.duplicate);
            setForm({ originalUrl: '', customUrl: '', expireAt: '' });
            setExpiryMode('none');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to process URL. Check your connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="url-form-container">
            <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                onSubmit={handleSubmit}
            >
                {/* Main Input Row */}
                <div className="main-input-wrapper">
                    <Link2 className="input-icon" size={20} style={{ marginLeft: '12px', color: 'var(--text-dim)' }} />
                    <input
                        className="main-input"
                        name="originalUrl"
                        type="url"
                        placeholder="Paste your long URL here..."
                        value={form.originalUrl}
                        onChange={handleChange}
                        required
                    />
                    <button type="submit" className="btn-shorten" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin" size={20} /> : (
                            <>
                                Shorten
                                <ChevronRight size={18} />
                            </>
                        )}
                    </button>
                </div>

                {/* Additional Options Row */}
                <div className="options-row">
                    <div className="option-group">
                        <label><Layout size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Custom Alias</label>
                        <div className="input-pill">
                            <span style={{ color: 'var(--text-ghost)', fontSize: '0.8rem', fontWeight: 600 }}>short.ly/</span>
                            <input
                                name="customUrl"
                                type="text"
                                placeholder="my-alias"
                                value={form.customUrl}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="option-group">
                        <label><Calendar size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Link Expiry</label>
                        <div className="expiry-presets">
                            {EXPIRY_PRESETS.map((p) => (
                                <button
                                    key={p.label}
                                    type="button"
                                    className={`preset-btn ${expiryMode === p.label ? 'preset-active' : ''}`}
                                    onClick={() => applyPreset(p)}
                                >
                                    {p.label}
                                </button>
                            ))}
                            {expiryMode !== 'none' && (
                                <button type="button" className="preset-btn preset-clear" onClick={clearExpiry}>
                                    <X size={12} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {expiryMode === 'Custom' && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            style={{ overflow: 'hidden' }}
                        >
                            <input
                                name="expireAt"
                                type="datetime-local"
                                value={form.expireAt}
                                onChange={handleChange}
                                min={new Date().toISOString().slice(0, 16)}
                                className="custom-date-input"
                                style={{ marginTop: '1.5rem' }}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="error-banner"
                            style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            <AlertCircle size={16} />
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.form>
        </section>
    );
}
