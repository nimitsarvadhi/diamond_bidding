import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { biddingApi } from '@/api/bidding.api';
import { Loading } from '@/components/common/Loading';
import { Card } from '@/components/common/Card';
import type { UserBid, BidHistoryItem, BidResult } from '@/types/user.types';
import { ROUTES } from '@/utils/constants';

export const BidDetail: React.FC = () => {
  const { bidId } = useParams<{ bidId: string }>();
  const navigate = useNavigate();
  const [userBid, setUserBid] = useState<UserBid | null>(null);
  const [history, setHistory] = useState<BidHistoryItem[]>([]);
  const [result, setResult] = useState<BidResult | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const id = bidId ? parseInt(bidId, 10) : 0;

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [bidRes, historyRes, resultRes] = await Promise.all([
        biddingApi.getMyBid(id),
        biddingApi.getBidHistory(id).catch(() => []),
        biddingApi.getResult(id).catch(() => null),
      ]);
      setUserBid(bidRes);
      setHistory(historyRes);
      setResult(resultRes);
      setEditAmount(bidRes.amount.toString());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bid');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleUpdateBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await biddingApi.updateBidAmount(id, parseFloat(editAmount));
      setEditMode(false);
      fetchData();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Failed to update bid');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d: string) => new Date(d).toLocaleString();
  const formatCurrency = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  const canEdit = userBid?.bid?.status === 'active' && userBid?.bid && new Date(userBid.bid.endTime) > new Date();

  useEffect(() => {
    if (!id || id < 1) {
      navigate(ROUTES.USER.MY_BIDS, { replace: true });
    }
  }, [id, navigate]);

  if (!id || id < 1) {
    return null;
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} style={styles.backBtn}>← Back</button>
      <h1 style={{ marginBottom: '1.5rem' }}>Bid Details</h1>
      {error && (
        <Card>
          <p style={{ color: '#dc2626', marginBottom: '0.5rem' }}>{error}</p>
          <button onClick={fetchData} style={styles.btnSecondary}>Retry</button>
          <button onClick={() => navigate(ROUTES.USER.ACTIVE_BIDS)} style={{ marginLeft: '0.5rem', ...styles.btnPrimary }}>
            Browse Active Bids
          </button>
        </Card>
      )}
      {loading && <Loading />}

      {!loading && !error && userBid && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card title={`${userBid.bid?.diamond?.name || `Bid #${id}`}`}>
            <div style={styles.info}>
              <div><strong>Your Bid:</strong> {formatCurrency(userBid.amount)}</div>
              <div><strong>Base Price:</strong> {formatCurrency(userBid.bid?.baseBidPrice ?? 0)}</div>
              <div><strong>Status:</strong> {userBid.bid?.status}</div>
              <div><strong>Ends:</strong> {userBid.bid?.endTime ? formatDate(userBid.bid.endTime) : '-'}</div>
            </div>

            {canEdit && !editMode && (
              <button onClick={() => setEditMode(true)} style={styles.btnPrimary}>
                Edit Bid
              </button>
            )}

            {canEdit && editMode && (
              <form onSubmit={handleUpdateBid} style={{ marginTop: '1rem' }}>
                {submitError && <div style={styles.formError}>{submitError}</div>}
                <input
                  type="number"
                  step="0.01"
                  min={userBid.bid?.baseBidPrice ?? 0}
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  required
                  style={styles.input}
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button type="submit" disabled={submitting} style={styles.btnPrimary}>
                    {submitting ? 'Saving...' : 'Save'}
                  </button>
                  <button type="button" onClick={() => { setEditMode(false); setEditAmount(userBid.amount.toString()); setSubmitError(null); }} style={styles.btnSecondary}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </Card>

          <Card title="Bid History">
            {history.length === 0 ? (
              <p style={{ color: '#64748b' }}>No edit history yet</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Previous</th>
                    <th style={styles.th}>New Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td style={styles.td}>{formatDate(h.createdAt)}</td>
                      <td style={styles.td}>{formatCurrency(h.previousAmount)}</td>
                      <td style={styles.td}><strong>{formatCurrency(h.newAmount)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card title="Result">
            {result === undefined ? (
              <p style={{ color: '#64748b' }}>Loading...</p>
            ) : result === null ? (
              <p style={{ color: '#64748b' }}>Result not yet declared. Check back after the auction ends.</p>
            ) : (
              <div>
                {result.isWinner ? (
                  <div style={styles.winBanner}>
                    You won this auction. Congratulations!
                  </div>
                ) : (
                  <div style={styles.loseBanner}>
                    You did not win. Winner: {result.winnerName} - {formatCurrency(result.winningAmount)}
                  </div>
                )}
                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                  Announced: {formatDate(result.announcedAt)}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  backBtn: { marginBottom: '1rem', padding: '0.25rem 0', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '0.875rem' },
  info: { display: 'grid', gap: '0.25rem', marginBottom: '1rem' },
  input: { width: '100%', maxWidth: '200px', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' },
  formError: { padding: '0.5rem', background: '#fee2e2', color: '#dc2626', borderRadius: '6px', marginBottom: '0.5rem' },
  btnPrimary: { padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSecondary: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' },
  td: { padding: '0.75rem', borderBottom: '1px solid #e2e8f0' },
  winBanner: { padding: '1rem', background: '#dcfce7', color: '#16a34a', borderRadius: '8px', fontWeight: 600 },
  loseBanner: { padding: '1rem', background: '#fef2f2', color: '#dc2626', borderRadius: '8px' },
};
