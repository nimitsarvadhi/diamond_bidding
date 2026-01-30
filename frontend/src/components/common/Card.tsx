import React from 'react';

interface Props {
  title?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const Card: React.FC<Props> = ({ title, children, style }) => (
  <div style={{ ...styles.card, ...style }}>
    {title && <h3 style={styles.title}>{title}</h3>}
    {children}
  </div>
);

const styles: Record<string, React.CSSProperties> = {
  card: { background: '#fff', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '1.5rem', marginBottom: '1.5rem' },
  title: { margin: '0 0 1rem', fontSize: '1.125rem', fontWeight: 600 },
};
