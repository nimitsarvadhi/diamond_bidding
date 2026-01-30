import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { diamondsApi } from '@/api/diamonds.api';
import { bidsApi } from '@/api/bids.api';
import { Card } from '@/components/common/Card';
import { Loading } from '@/components/common/Loading';
import { ROUTES } from '@/utils/constants';
import type { DiamondListItem } from '@/types/admin.types';

export const CreateBid: React.FC = () => {
  const navigate = useNavigate();
  const [diamonds, setDiamonds] = useState<DiamondListItem[]>([]);
  const [loadingDiamonds, setLoadingDiamonds] = useState(true);
  const [formData, setFormData] = useState({
    diamondId: '',
    baseBidPrice: '',
    startTime: '',
    endTime: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    diamondsApi.list({ limit: 100 })
      .then((res) => setDiamonds(res.data))
      .catch(() => setError('Failed to load diamonds'))
      .finally(() => setLoadingDiamonds(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await bidsApi.create({
        diamondId: parseInt(formData.diamondId, 10),
        baseBidPrice: parseFloat(formData.baseBidPrice),
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
      });
      navigate(ROUTES.ADMIN.MONITOR_BIDS);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create bid');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDiamonds) return <Loading />;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Create Bid / Auction</h1>
      <Card>
        <form onSubmit={handleSubmit}>
          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.row}>
            <label>Diamond *</label>
            <select
              value={formData.diamondId}
              onChange={(e) => setFormData({ ...formData, diamondId: e.target.value })}
              required
              style={styles.input}
            >
              <option value="">Select diamond</option>
              {diamonds.map((d) => (
                <option key={d.id} value={d.id}>{d.name} - ${d.basePrice}</option>
              ))}
            </select>
          </div>
          <div style={styles.row}>
            <label>Base Bid Price *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.baseBidPrice}
              onChange={(e) => setFormData({ ...formData, baseBidPrice: e.target.value })}
              required
              placeholder="0.00"
              style={styles.input}
            />
          </div>
          <div style={styles.grid}>
            <div style={styles.row}>
              <label>Start Time *</label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label>End Time *</label>
              <input
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
                style={styles.input}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="submit" disabled={submitting} style={styles.btnPrimary}>
              {submitting ? 'Creating...' : 'Create Bid'}
            </button>
            <button type="button" onClick={() => navigate(ROUTES.ADMIN.DASHBOARD)} style={styles.btnSecondary}>
              Cancel
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  row: { marginBottom: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' },
  input: { width: '100%', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' },
  error: { padding: '0.75rem', background: '#fee2e2', color: '#dc2626', borderRadius: '6px', marginBottom: '1rem' },
  btnPrimary: { padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSecondary: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
};
