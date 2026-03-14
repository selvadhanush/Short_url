import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Download, ExternalLink, QrCode, MousePointerClick, Clock } from 'lucide-react';

export default function ResultCard({ result, isDuplicate }) {
    const [copied, setCopied] = useState(false);
    const [showQR, setShowQR] = useState(false);

    if (!result) return null;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(result.shortUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            const el = document.createElement('textarea');
            el.value = result.shortUrl;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const formatDate = (dateStr) =>
        dateStr ? new Date(dateStr).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : 'Lifetime';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="result-display"
        >
            <div className="result-main">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span className={`badge ${isDuplicate ? 'badge-expired' : 'badge-active'}`}>
                        {isDuplicate ? 'Reusing Link' : 'Success'}
                    </span>
                    {result.expireAt && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> {formatDate(result.expireAt)}
                        </span>
                    )}
                </div>

                <h3>Shortened Link</h3>
                <div className="short-url-output">{result.shortUrl}</div>

                <div className="result-actions">
                    <button className="btn-action" onClick={handleCopy} style={{ background: copied ? 'var(--success)' : '' }}>
                        {copied ? <Check size={18} /> : <Copy size={18} />}
                        {copied ? 'Copied' : 'Copy'}
                    </button>

                    <a href={result.shortUrl} target="_blank" rel="noopener noreferrer" className="btn-action">
                        <ExternalLink size={18} />
                        Visit
                    </a>

                    <button className="btn-action" onClick={() => setShowQR(!showQR)}>
                        <QrCode size={18} />
                        QR Code
                    </button>
                </div>

                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        <MousePointerClick size={14} /> {result.clicks} Clicks
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {(showQR || true) && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="qr-preview-container"
                    >
                        <div className="qr-preview">
                            <img
                                src={result.qrCode}
                                alt="Short URL QR Code"
                                style={{ width: '100%', height: 'auto', display: 'block' }}
                            />
                        </div>
                        <a
                            href={result.qrCode}
                            download={`qr-${result.shortId}.png`}
                            className="btn-download-qr"
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '12px' }}
                        >
                            <Download size={14} /> Download PNG
                        </a>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
