import { motion } from 'framer-motion';
import AnalyticsTable from '../components/AnalyticsTable';

export default function Dashboard() {
    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="dashboard-page"
        >
            <section className="hero" style={{ padding: '4rem 0 2rem' }}>
                <h1 className="hero-title" style={{ fontSize: '3.5rem' }}>Insights <span>Center</span></h1>
                <p className="hero-subtitle" style={{ color: 'var(--text-main)' }}>Real-time performance metrics and audience engagement data for your shortened URLs.</p>
            </section>

            <section style={{ marginTop: '2rem' }}>
                <AnalyticsTable />
            </section>
        </motion.main>
    );
}
