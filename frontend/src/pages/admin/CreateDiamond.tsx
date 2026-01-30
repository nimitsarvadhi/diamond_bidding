import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { diamondsApi } from '@/api/diamonds.api';
import { Card } from '@/components/common/Card';
import { ROUTES } from '@/utils/constants';

export const CreateDiamond: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    basePrice: '',
    description: '',
    carat: '',
    color: '',
    clarity: '',
    cut: '',
    imageUrl: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await diamondsApi.create({
        name: formData.name,
        basePrice: parseFloat(formData.basePrice),
        description: formData.description || undefined,
        carat: formData.carat ? parseFloat(formData.carat) : undefined,
        color: formData.color || undefined,
        clarity: formData.clarity || undefined,
        cut: formData.cut || undefined,
        imageUrl: formData.imageUrl || undefined,
        isActive: formData.isActive,
      });
      navigate(ROUTES.ADMIN.DASHBOARD);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create diamond');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Create Diamond</h1>
      <Card>
        <form onSubmit={handleSubmit}>
          {error && <div style={styles.error}>{error}</div>}
          <div style={styles.row}>
            <label>Name *</label>
            <input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="Diamond name"
              style={styles.input}
            />
          </div>
          <div style={styles.row}>
            <label>Base Price *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.basePrice}
              onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
              required
              placeholder="0.00"
              style={styles.input}
            />
          </div>
          <div style={styles.row}>
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Optional description"
              style={styles.input}
              rows={3}
            />
          </div>
          <div style={styles.grid}>
            <div style={styles.row}>
              <label>Carat</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.carat}
                onChange={(e) => setFormData({ ...formData, carat: e.target.value })}
                placeholder="e.g. 2.5"
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label>Color</label>
              <input
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="e.g. D, E"
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label>Clarity</label>
              <input
                value={formData.clarity}
                onChange={(e) => setFormData({ ...formData, clarity: e.target.value })}
                placeholder="e.g. VS1"
                style={styles.input}
              />
            </div>
            <div style={styles.row}>
              <label>Cut</label>
              <input
                value={formData.cut}
                onChange={(e) => setFormData({ ...formData, cut: e.target.value })}
                placeholder="e.g. Round"
                style={styles.input}
              />
            </div>
          </div>
          <div style={styles.row}>
            <label>Image URL</label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://..."
              style={styles.input}
            />
          </div>
          <div style={styles.row}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              Active
            </label>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="submit" disabled={loading} style={styles.btnPrimary}>
              {loading ? 'Creating...' : 'Create Diamond'}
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
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' },
  input: { width: '100%', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' },
  error: { padding: '0.75rem', background: '#fee2e2', color: '#dc2626', borderRadius: '6px', marginBottom: '1rem' },
  btnPrimary: { padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSecondary: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
};
