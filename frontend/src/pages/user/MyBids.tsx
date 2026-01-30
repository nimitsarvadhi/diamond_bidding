import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { biddingApi } from '@/api/bidding.api';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card } from '@/components/common/Card';
import type { UserBid } from '@/types/user.types';
import { ROUTES } from '@/utils/constants';

export const MyBids: React.FC = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState<UserBid[]>([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'closed'>('all');

  const fetchBids = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await biddingApi.getMyBids({
        page,
        limit: 10,
        status: filter === 'all' ? undefined : filter,
      });
      setBids(res.data);
      setPagination(res.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load my bids');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchBids(); }, [fetchBids]);

  const formatDate = (d: string) => new Date(d).toLocaleString();
  const formatCurrency = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  const isActive = (b: UserBid) => b.bid?.status === 'active' && new Date(b.bid.endTime) > new Date();
  const isEnded = (b: UserBid) => b.bid && new Date(b.bid.endTime) <= new Date();

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>My Bids</h1>
      {error && <ErrorMessage message={error} onRetry={() => fetchBids()} />}
      {loading && <Loading />}

      {!loading && !error && (
        <>
          <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
            {(['all', 'active', 'closed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  ...styles.filterBtn,
                  ...(filter === f ? styles.filterBtnActive : {}),
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {bids.length === 0 ? (
            <Card>
              <p style={{ color: '#64748b' }}>You have no bids yet.</p>
              <button onClick={() => navigate(ROUTES.USER.ACTIVE_BIDS)} style={styles.btnPrimary}>
                Browse Active Bids
              </button>
            </Card>
          ) : (
            <div style={styles.list}>
              {bids.map((ub) => (
                <Card key={ub.id}>
                  <div style={styles.bidRow}>
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem' }}>{ub.bid?.diamond?.name || `Bid #${ub.bidId}`}</h3>
                      <div style={styles.meta}>
                        Your bid: <strong>{formatCurrency(ub.amount)}</strong>
                        {ub.bid && ` • Status: ${ub.bid.status}`}
                        {ub.bid && ` • Ends: ${formatDate(ub.bid.endTime)}`}
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(ROUTES.USER.BID_DETAIL(ub.bidId))}
                      style={styles.btnSecondary}
                    >
                      View Details
                    </button>
                  </div>
                  {isActive(ub) && (
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', color: '#16a34a' }}>
                      You can edit your bid until end time
                    </p>
                  )}
                  {isEnded(ub) && (
                    ub.result ? (
                      <div style={styles.resultBanner}>
                        {ub.result.isWinner ? (
                          <strong style={{ color: '#16a34a' }}>You won!</strong>
                        ) : (
                          <>Winner: <strong>{ub.result.winnerName}</strong> – {formatCurrency(ub.result.winningAmount)}</>
                        )}
                      </div>
                    ) : (
                      <p style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                        Auction ended – winner not yet declared.
                      </p>
                    )
                  )}
                </Card>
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
        </>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  list: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  bidRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' },
  meta: { fontSize: '0.875rem', color: '#64748b' },
  resultBanner: { marginTop: '0.5rem', padding: '0.5rem 0.75rem', background: '#f1f5f9', borderRadius: '6px', fontSize: '0.875rem' },
  filterBtn: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  filterBtnActive: { background: '#1e40af', color: '#fff' },
  btnPrimary: { marginTop: '0.5rem', padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSecondary: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer', flexShrink: 0 },
  btnSmall: { padding: '0.25rem 0.5rem', fontSize: '0.875rem', border: 'none', borderRadius: '4px', cursor: 'pointer', background: '#e2e8f0' },
};
