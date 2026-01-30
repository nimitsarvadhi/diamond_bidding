import React from 'react';

interface Props {
  message: string;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<Props> = ({ message, onRetry }) => (
  <div style={styles.container}>
    <p style={styles.message}>{message}</p>
    {onRetry && (
      <button onClick={onRetry} style={styles.button}>Retry</button>
    )}
  </div>
);

const styles: Record<string, React.CSSProperties> = {
  container: { padding: '2rem', textAlign: 'center', background: '#fee2e2', borderRadius: '8px', margin: '1rem 0' },
  message: { color: '#dc2626', marginBottom: '0.5rem' },
  button: { padding: '0.5rem 1rem', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
};
