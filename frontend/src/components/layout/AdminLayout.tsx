import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/utils/constants';

const navItems = [
  { to: ROUTES.ADMIN.DASHBOARD, label: 'Dashboard' },
  { to: ROUTES.ADMIN.USERS, label: 'Users' },
  { to: ROUTES.ADMIN.CREATE_DIAMOND, label: 'Create Diamond' },
  { to: ROUTES.ADMIN.CREATE_BID, label: 'Create Bid' },
  { to: ROUTES.ADMIN.MONITOR_BIDS, label: 'Monitor Bids' },
  { to: ROUTES.ADMIN.DECLARE_WINNER, label: 'Declare Winner' },
];

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <h2 style={styles.sidebarTitle}>Admin</h2>
        <nav style={styles.nav}>
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === ROUTES.ADMIN.DASHBOARD}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {}),
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div style={styles.sidebarFooter}>
          <span style={styles.userName}>{user?.name}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </aside>
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', minHeight: '100vh', background: '#f8fafc' },
  sidebar: {
    width: '240px',
    background: '#1e3a5f',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    padding: '1rem 0',
  },
  sidebarTitle: { padding: '0 1rem 1rem', fontSize: '1.25rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.2)' },
  nav: { flex: 1, padding: '1rem 0' },
  navLink: {
    display: 'block',
    padding: '0.75rem 1rem',
    color: '#94a3b8',
    textDecoration: 'none',
    transition: 'all 0.2s',
  },
  navLinkActive: { background: 'rgba(255,255,255,0.1)', color: '#fff' },
  sidebarFooter: { padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' },
  userName: { display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem' },
  logoutBtn: { padding: '0.5rem 1rem', background: 'transparent', border: '1px solid #94a3b8', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem' },
  main: { flex: 1, padding: '2rem', overflow: 'auto' },
};
