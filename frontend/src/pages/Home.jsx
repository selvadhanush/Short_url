import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BarChart, Zap, Globe, Shield, Smartphone, Infinity, RefreshCw } from 'lucide-react';
import UrlForm from '../components/UrlForm';
import ResultCard from '../components/ResultCard';

export default function Home() {
    const [result, setResult] = useState(null);
    const [isDuplicate, setIsDuplicate] = useState(false);

    const handleResult = (data, duplicate = false) => {
        setResult(data);
        setIsDuplicate(duplicate);
    };

    return (
        <main className="home-page">
            {/* Ambient Background Blobs */}
            <div className="ambient-blob blob-1"></div>
            <div className="ambient-blob blob-2"></div>

            {/* Hero Section */}
            <section className="hero">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hero-badge"
                >
                    <Sparkles size={14} /> Future-Ready URL Management
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="hero-title"
                >
                    Elevate Your Digital <br /> <span>Presence</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="hero-subtitle"
                    style={{ color: 'var(--text-main)' }}
                >
                    Experience the next generation of URL shortening. Professional-grade analytics, custom branding, and instant redirects.
                </motion.p>
            </section>

            {/* Main Interaction Area */}
            <div style={{ position: 'relative', zIndex: 10 }}>
                <UrlForm onResult={handleResult} />

                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 40 }}
                            style={{ marginTop: '3rem' }}
                        >
                            <ResultCard result={result} isDuplicate={isDuplicate} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Feature Highlights */}
            <section style={{ marginTop: '8rem', paddingBottom: '4rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Built for Professionals</h2>
                    <p style={{ color: 'var(--text-dim)' }}>Everything you need to manage and scale your links.</p>
                </div>

                <div className="features-grid">
                    {[
                        { icon: <Zap color="var(--accent-cyan)" />, title: 'Edge Redirection', desc: 'Global low-latency redirects via Redis caching.' },
                        { icon: <BarChart color="var(--accent-cyan)" />, title: 'Real-time Data', desc: 'Detailed click tracking and engagement metrics.' },
                        { icon: <Smartphone color="var(--accent-cyan)" />, title: 'QR Integration', desc: 'Instant high-res QR codes for physical marketing.' },
                        { icon: <Shield color="var(--accent-cyan)" />, title: 'Secure Expiry', desc: 'Automated link cleanup with custom expiration.' },
                        { icon: <Infinity color="var(--accent-cyan)" />, title: 'Custom Branded', desc: 'Total control over your link aliases and branding.' },
                        { icon: <RefreshCw color="var(--accent-cyan)" />, title: 'Persistence', desc: 'Reliable industrial-grade MongoDB link storage.' },
                    ].map(({ icon, title, desc }, idx) => (
                        <motion.div
                            key={title}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.05 }}
                            className="feature-card"
                            style={{ padding: '2rem' }}
                        >
                            <div style={{ background: 'rgba(255,255,255,0.03)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                                {icon}
                            </div>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>{title}</h3>
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>
        </main>
    );
}
