import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/common/Card';
import { ROUTES } from '@/utils/constants';

const quickLinks = [
  { to: ROUTES.USER.ACTIVE_BIDS, label: 'Active Bids', desc: 'Browse and place bids on active auctions' },
  { to: ROUTES.USER.MY_BIDS, label: 'My Bids', desc: 'View and manage your placed bids' },
];

const UserDashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1 style={{ marginBottom: '0.5rem' }}>User Dashboard</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Welcome back, {user?.name}</p>
      <Card>
        <h2 style={{ marginBottom: '1rem' }}>Quick Actions</h2>
        <div style={styles.grid}>
          {quickLinks.map(({ to, label, desc }) => (
            <Link key={to} to={to} style={styles.card}>
              <h3 style={styles.cardTitle}>{label}</h3>
              <p style={styles.cardDesc}>{desc}</p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '1rem',
  },
  card: {
    padding: '1rem',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'all 0.2s',
  },
  cardTitle: { margin: '0 0 0.25rem', fontSize: '1rem' },
  cardDesc: { margin: 0, fontSize: '0.875rem', color: '#64748b' },
};

export default UserDashboard;
