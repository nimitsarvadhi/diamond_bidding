import React, { useState, useEffect, useCallback } from 'react';
import { bidsApi } from '@/api/bids.api';
import { adminApi } from '@/api/admin.api';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card } from '@/components/common/Card';
import type { BidListItem, BidOverview } from '@/types/admin.types';

const POLL_INTERVAL_MS = 5000;

export const MonitorBids: React.FC = () => {
  const [bids, setBids] = useState<BidListItem[]>([]);
  const [selectedBid, setSelectedBid] = useState<BidListItem | null>(null);
  const [bidOverview, setBidOverview] = useState<BidOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });

  const fetchBids = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await bidsApi.list({ page, limit: 20 });
      setBids(res.data);
      setPagination(res.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bids');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBidOverview = useCallback(async (bidId: number) => {
    setLoadingOverview(true);
    try {
      const overview = await adminApi.getBidsForBid(bidId);
      setBidOverview(overview);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bid details');
      setBidOverview(null);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    fetchBids();
  }, [fetchBids]);

  useEffect(() => {
    if (!selectedBid) {
      setBidOverview(null);
      return;
    }
    fetchBidOverview(selectedBid.id);
    const interval = setInterval(() => fetchBidOverview(selectedBid.id), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [selectedBid, fetchBidOverview]);

  const formatDate = (d: string) => new Date(d).toLocaleString();
  const formatCurrency = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Monitor Bids</h1>
      {error && <ErrorMessage message={error} onRetry={() => fetchBids()} />}
      {loading && <Loading />}

      {!loading && !error && (
        <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '1.5rem' }}>
          <Card title="All Bids">
            {bids.length === 0 ? (
              <p style={{ color: '#64748b' }}>No bids yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {bids.map((b) => (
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
                      Base: {formatCurrency(b.baseBidPrice)} | {b.status} | Ends: {formatDate(b.endTime)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {pagination.totalPages > 1 && (
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                <button
                  disabled={pagination.currentPage <= 1}
                  onClick={() => fetchBids(pagination.currentPage - 1)}
                  style={styles.btnSmall}
                >
                  Prev
                </button>
                <span style={{ alignSelf: 'center' }}>Page {pagination.currentPage} of {pagination.totalPages}</span>
                <button
                  disabled={pagination.currentPage >= pagination.totalPages}
                  onClick={() => fetchBids(pagination.currentPage + 1)}
                  style={styles.btnSmall}
                >
                  Next
                </button>
              </div>
            )}
          </Card>

          <Card title={selectedBid ? `Bid #${selectedBid.id} - User Bids` : 'Select a bid'}>
            {!selectedBid ? (
              <p style={{ color: '#64748b' }}>Select a bid from the list to view user participation</p>
            ) : loadingOverview ? (
              <Loading />
            ) : bidOverview ? (
              <div>
                <div style={styles.bidSummary}>
                  <div><strong>Diamond:</strong> {bidOverview.bid.diamond.name}</div>
                  <div><strong>Base Price:</strong> {formatCurrency(bidOverview.bid.baseBidPrice)}</div>
                  <div><strong>Status:</strong> {bidOverview.bid.status}</div>
                  <div><strong>Start:</strong> {formatDate(bidOverview.bid.startTime)}</div>
                  <div><strong>End:</strong> {formatDate(bidOverview.bid.endTime)}</div>
                </div>
                {bidOverview.result && (
                  <div style={styles.winnerBanner}>
                    Winner: {bidOverview.result.winnerName} - {formatCurrency(bidOverview.result.winningAmount)}
                  </div>
                )}
                <h4 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>User Bids (by amount)</h4>
                {bidOverview.userBids.length === 0 ? (
                  <p style={{ color: '#64748b' }}>No user bids yet</p>
                ) : (
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>User</th>
                        <th>Email</th>
                        <th>Amount</th>
                        <th>Edits</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bidOverview.userBids.map((ub, i) => (
                        <tr key={ub.userBidId}>
                          <td>{i + 1}</td>
                          <td>{ub.userName}</td>
                          <td>{ub.userEmail}</td>
                          <td><strong>{formatCurrency(ub.amount)}</strong></td>
                          <td>{ub.bidHistoryCount}</td>
                          <td>{formatDate(ub.lastUpdated)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                  Auto-refreshes every {POLL_INTERVAL_MS / 1000}s
                </p>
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
    transition: 'all 0.2s',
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
    fontWeight: 600,
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  btnSmall: { padding: '0.25rem 0.5rem', fontSize: '0.875rem', border: 'none', borderRadius: '4px', cursor: 'pointer', background: '#e2e8f0' },
};
