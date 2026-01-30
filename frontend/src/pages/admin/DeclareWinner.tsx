import React, { useState, useEffect, useCallback } from 'react';
import { bidsApi } from '@/api/bids.api';
import { adminApi } from '@/api/admin.api';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card } from '@/components/common/Card';
import type { BidListItem, BidOverview } from '@/types/admin.types';

export const DeclareWinner: React.FC = () => {
  const [bids, setBids] = useState<BidListItem[]>([]);
  const [closedBids, setClosedBids] = useState<BidListItem[]>([]);
  const [selectedBid, setSelectedBid] = useState<BidListItem | null>(null);
  const [bidOverview, setBidOverview] = useState<BidOverview | null>(null);
  const [selectedWinnerId, setSelectedWinnerId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchBids = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bidsApi.list({ limit: 100 });
      const ended = res.data.filter((b) => new Date(b.endTime) <= new Date());
      setClosedBids(ended);
      setBids(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bids');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBids();
  }, [fetchBids]);

  useEffect(() => {
    if (!selectedBid) {
      setBidOverview(null);
      setSelectedWinnerId(null);
      return;
    }
    setLoadingOverview(true);
    setSelectedWinnerId(null);
    adminApi
      .getBidsForBid(selectedBid.id)
      .then((overview) => {
        setBidOverview(overview);
        if (overview.userBids.length > 0 && !overview.result) {
          setSelectedWinnerId(overview.userBids[0].userId);
        } else {
          setSelectedWinnerId(null);
        }
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Failed to load bid');
        setBidOverview(null);
      })
      .finally(() => setLoadingOverview(false));
  }, [selectedBid]);

  const handleDeclareWinner = async () => {
    if (!selectedBid) return;
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await adminApi.declareWinner(selectedBid.id, selectedWinnerId ?? undefined);
      setSuccess('Winner declared successfully!');
      const overview = await adminApi.getBidsForBid(selectedBid.id);
      setBidOverview(overview);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to declare winner');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d: string) => new Date(d).toLocaleString();
  const formatCurrency = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Declare Winner</h1>
      {error && <ErrorMessage message={error} onRetry={fetchBids} />}
      {success && <div style={styles.success}>{success}</div>}
      {loading && <Loading />}

      {!loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '1.5rem' }}>
          <Card title="Ended Bids (eligible for winner)">
            {closedBids.length === 0 ? (
              <p style={{ color: '#64748b' }}>No ended bids yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {closedBids.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBid(b)}
                    style={{
                      ...styles.bidItem,
                      ...(selectedBid?.id === b.id ? styles.bidItemActive : {}),
                    }}
                  >
                    <div><strong>Bid #{b.id}</strong> - {b.diamond?.name || 'Diamond'}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                      Ended: {formatDate(b.endTime)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title={selectedBid ? `Select Winner - Bid #${selectedBid.id}` : 'Select a bid'}>
            {!selectedBid ? (
              <p style={{ color: '#64748b' }}>Select an ended bid to declare winner</p>
            ) : loadingOverview ? (
              <Loading />
            ) : bidOverview ? (
              <div>
                <div style={styles.bidSummary}>
                  <div><strong>Diamond:</strong> {bidOverview.bid.diamond.name}</div>
                  <div><strong>Base Price:</strong> {formatCurrency(bidOverview.bid.baseBidPrice)}</div>
                  <div><strong>End Time:</strong> {formatDate(bidOverview.bid.endTime)}</div>
                </div>

                {bidOverview.result ? (
                  <div style={styles.winnerBanner}>
                    Winner already declared: {bidOverview.result.winnerName} - {formatCurrency(bidOverview.result.winningAmount)}
                  </div>
                ) : (
                  <>
                    <h4 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Select Winning Bid</h4>
                    {bidOverview.userBids.length === 0 ? (
                      <p style={{ color: '#64748b' }}>No user bids on this auction</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {bidOverview.userBids.map((ub) => (
                          <label
                            key={ub.userBidId}
                            style={{
                              ...styles.winnerOption,
                              ...(selectedWinnerId === ub.userId ? styles.winnerOptionActive : {}),
                            }}
                          >
                            <input
                              type="radio"
                              name="winner"
                              checked={selectedWinnerId === ub.userId}
                              onChange={() => setSelectedWinnerId(ub.userId)}
                            />
                            <div>
                              <strong>{ub.userName}</strong> ({ub.userEmail}) - {formatCurrency(ub.amount)}
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                    {bidOverview.userBids.length > 0 && selectedBid && new Date(selectedBid.endTime) <= new Date() && (
                      <button
                        onClick={handleDeclareWinner}
                        disabled={submitting}
                        style={styles.btnPrimary}
                      >
                        {submitting ? 'Declaring...' : 'Declare Winner'}
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : null}
          </Card>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  bidItem: {
    padding: '0.75rem',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  bidItemActive: { borderColor: '#2563eb', background: '#eff6ff' },
  bidSummary: {
    padding: '1rem',
    background: '#f8fafc',
    borderRadius: '8px',
    display: 'grid',
    gap: '0.25rem',
  },
  winnerBanner: {
    marginTop: '0.5rem',
    padding: '0.75rem',
    background: '#dcfce7',
    color: '#16a34a',
    borderRadius: '8px',
  },
  winnerOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  winnerOptionActive: { borderColor: '#2563eb', background: '#eff6ff' },
  success: {
    padding: '0.75rem',
    background: '#dcfce7',
    color: '#16a34a',
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  btnPrimary: {
    marginTop: '1rem',
    padding: '0.5rem 1rem',
    background: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};
