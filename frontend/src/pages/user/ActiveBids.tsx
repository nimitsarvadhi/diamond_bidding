import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { biddingApi } from '@/api/bidding.api';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card } from '@/components/common/Card';
import type { ActiveBid } from '@/types/user.types';
import { ROUTES } from '@/utils/constants';

export const ActiveBids: React.FC = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState<ActiveBid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [placeModal, setPlaceModal] = useState<ActiveBid | null>(null);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchBids = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await biddingApi.getActiveBids();
      setBids(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load active bids');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBids(); }, [fetchBids]);

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeModal) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await biddingApi.placeBid(placeModal.id, parseFloat(amount));
      setPlaceModal(null);
      setAmount('');
      navigate(ROUTES.USER.MY_BIDS);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Failed to place bid');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d: string) => new Date(d).toLocaleString();
  const formatCurrency = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Active Bids</h1>
      {error && <ErrorMessage message={error} onRetry={fetchBids} />}
      {loading && <Loading />}

      {!loading && !error && (
        <>
          {bids.length === 0 ? (
            <Card>
              <p style={{ color: '#64748b' }}>No active bids at the moment. Check back later.</p>
            </Card>
          ) : (
            <div style={styles.grid}>
              {bids.map((bid) => (
                <Card key={bid.id}>
                  <div style={styles.bidHeader}>
                    <h3>{bid.diamond.name}</h3>
                    <span style={styles.bidId}>Bid #{bid.id}</span>
                  </div>
                  <div style={styles.bidInfo}>
                    <div><strong>Base Bid Price:</strong> {formatCurrency(bid.baseBidPrice)}</div>
                    <div><strong>Ends:</strong> {formatDate(bid.endTime)}</div>
                  </div>
                  <button
                    onClick={() => { setPlaceModal(bid); setAmount(bid.baseBidPrice.toString()); setSubmitError(null); }}
                    style={styles.btnPrimary}
                  >
                    Place Bid
                  </button>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {placeModal && (
        <div style={styles.modalOverlay} onClick={() => !submitting && setPlaceModal(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>Place Bid - {placeModal.diamond.name}</h3>
            <p>Minimum: {formatCurrency(placeModal.baseBidPrice)}</p>
            <form onSubmit={handlePlaceBid}>
              {submitError && <div style={styles.formError}>{submitError}</div>}
              <input
                type="number"
                step="0.01"
                min={placeModal.baseBidPrice}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                placeholder="Enter amount"
                style={styles.input}
              />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" disabled={submitting} style={styles.btnPrimary}>
                  {submitting ? 'Placing...' : 'Place Bid'}
                </button>
                <button type="button" onClick={() => setPlaceModal(null)} disabled={submitting} style={styles.btnSecondary}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' },
  bidHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' },
  bidId: { fontSize: '0.875rem', color: '#64748b' },
  bidInfo: { marginBottom: '1rem', fontSize: '0.875rem', display: 'grid', gap: '0.25rem' },
  btnPrimary: { padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', width: '100%' },
  btnSecondary: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', padding: '1.5rem', borderRadius: '12px', minWidth: '320px' },
  input: { width: '100%', padding: '0.5rem', marginBottom: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' },
  formError: { padding: '0.5rem', background: '#fee2e2', color: '#dc2626', borderRadius: '6px', marginBottom: '0.5rem' },
};
