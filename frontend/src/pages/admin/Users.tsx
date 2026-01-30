import React, { useState, useEffect, useCallback } from 'react';
import { usersApi } from '@/api/users.api';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card } from '@/components/common/Card';
import type { UserListItem } from '@/types/admin.types';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createModal, setCreateModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user', isActive: true });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await usersApi.list({ page, limit: 10 });
      setUsers(res.data);
      setPagination(res.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleStatus = async (user: UserListItem) => {
    try {
      await usersApi.toggleStatus(user.id, !user.isActive);
      fetchUsers(pagination.currentPage);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update status');
    }
  };

  const handleAssignRole = async (userId: number, role: string) => {
    try {
      await usersApi.assignRole(userId, role);
      fetchUsers(pagination.currentPage);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to assign role');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      await usersApi.create(formData);
      setCreateModal(false);
      setFormData({ name: '', email: '', password: '', role: 'user', isActive: true });
      fetchUsers(1);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>User Management</h1>
        <button onClick={() => setCreateModal(true)} style={styles.btnPrimary}>Create User</button>
      </div>

      {createModal && (
        <div style={styles.modalOverlay} onClick={() => !submitting && setCreateModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>Create User</h3>
            <form onSubmit={handleCreate}>
              {formError && <div style={styles.formError}>{formError}</div>}
              <input
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                style={styles.input}
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                style={styles.input}
              />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                style={styles.input}
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                style={styles.input}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" disabled={submitting} style={styles.btnPrimary}>{submitting ? 'Creating...' : 'Create'}</button>
                <button type="button" onClick={() => setCreateModal(false)} disabled={submitting} style={styles.btnSecondary}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && <ErrorMessage message={error} onRetry={() => fetchUsers()} />}
      {loading && <Loading />}

      {!loading && !error && (
        <Card>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
                      {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.75rem' }}>{u.name}</td>
                  <td style={{ padding: '0.75rem' }}>{u.email}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <select
                      value={u.role}
                      onChange={(e) => handleAssignRole(u.id, e.target.value)}
                      style={styles.select}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ color: u.isActive ? '#16a34a' : '#dc2626' }}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={() => handleToggleStatus(u)}
                      style={{ ...styles.btnSmall, ...(u.isActive ? styles.btnDanger : styles.btnSuccess) }}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagination.totalPages > 1 && (
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() => fetchUsers(pagination.currentPage - 1)}
                style={styles.btnSmall}
              >
                Prev
              </button>
              <span style={{ alignSelf: 'center' }}>Page {pagination.currentPage} of {pagination.totalPages}</span>
              <button
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => fetchUsers(pagination.currentPage + 1)}
                style={styles.btnSmall}
              >
                Next
              </button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' },
  select: { padding: '0.25rem', borderRadius: '4px', border: '1px solid #e2e8f0' },
  input: { width: '100%', padding: '0.5rem', marginBottom: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px' },
  btnPrimary: { padding: '0.5rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSecondary: { padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSmall: { padding: '0.25rem 0.5rem', fontSize: '0.875rem', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  btnDanger: { background: '#fee2e2', color: '#dc2626' },
  btnSuccess: { background: '#dcfce7', color: '#16a34a' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', padding: '1.5rem', borderRadius: '12px', minWidth: '320px' },
  formError: { padding: '0.5rem', background: '#fee2e2', color: '#dc2626', borderRadius: '6px', marginBottom: '0.5rem' },
};
