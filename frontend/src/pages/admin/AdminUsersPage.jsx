import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Power, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Spinner';
import { formatCurrency, formatDate, ORDER_STATUS_TONES } from '../../utils/format';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const qs = params.toString();
      const res = await api.get(qs ? `/admin/users?${qs}` : '/admin/users');
      setUsers(res.data.data || []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, toast]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const openDetails = async (u) => {
    setDetailLoading(true);
    setSelectedUser({ user: u, orders: [], stats: { orderCount: u.orderCount, totalSpent: u.totalSpent } });
    try {
      const res = await api.get(`/admin/users/${u._id}`);
      setSelectedUser(res.data.data);
    } catch (err) {
      toast.error(err.userMessage || 'Could not load user details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (u) => {
    try {
      const res = await api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
      toast.success(res.data.message);
      loadUsers();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update account status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      toast.success('User account deleted.');
      setDeleteTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(err.userMessage || 'Could not delete user.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          User Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View registered customers, inspect order history, activate/deactivate accounts, or remove users.
        </p>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="input-field py-2 pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto min-w-[160px] py-2"
        >
          <option value="">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Deactivated Only</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <PageLoader label="Loading registered users..." />
        ) : users.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-slate-500">
            No users found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Orders</th>
                  <th className="px-5 py-3">Spent</th>
                  <th className="px-5 py-3">Verification</th>
                  <th className="px-5 py-3">Account</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{u.name}</p>
                            <p className="truncate text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={u.role === 'admin' ? 'indigo' : 'slate'}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-slate-700">{u.orderCount}</td>
                      <td className="px-5 py-3.5 tabular-nums font-semibold text-slate-900">
                        {formatCurrency(u.totalSpent)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={u.isVerified ? 'emerald' : 'amber'}>
                          {u.isVerified ? 'Verified' : 'Unverified'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={u.isActive ? 'emerald' : 'rose'}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openDetails(u)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600"
                            title="View user details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            disabled={isSelf}
                            onClick={() => handleToggleStatus(u)}
                            className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                              u.isActive
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={u.isActive ? 'Deactivate user' : 'Activate user'}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(u)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title="User Profile & Orders"
        size="lg"
      >
        {selectedUser && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedUser.user.name}</h3>
                <p className="text-sm text-slate-500">{selectedUser.user.email}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Phone: {selectedUser.user.phone || 'Not provided'} &bull; Joined{' '}
                  {formatDate(selectedUser.user.createdAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="tabular-nums text-xl font-extrabold text-brand-600">
                  {formatCurrency(selectedUser.stats?.totalSpent || 0)}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedUser.stats?.orderCount || 0} total orders
                </p>
              </div>
            </div>

            {detailLoading ? (
              <PageLoader label="Loading order history..." />
            ) : !selectedUser.orders?.length ? (
              <p className="py-6 text-center text-sm text-slate-500">
                This user has not placed any orders yet.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Order</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Total</th>
                      <th className="px-4 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedUser.orders.map((o) => (
                      <tr key={o._id}>
                        <td className="px-4 py-2.5">
                          <Link
                            to={`/admin/orders/${o._id}`}
                            onClick={() => setSelectedUser(null)}
                            className="font-mono text-xs font-bold text-brand-600 hover:underline"
                          >
                            {o.orderNumber}
                          </Link>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-500">
                          {formatDate(o.createdAt)}
                        </td>
                        <td className="px-4 py-2.5 tabular-nums text-xs font-bold">
                          {formatCurrency(o.totalAmount)}
                        </td>
                        <td className="px-4 py-2.5">
                          <Badge tone={ORDER_STATUS_TONES[o.status]}>{o.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}" (${deleteTarget?.email})?`}
        confirmLabel="Delete Account"
      />
    </div>
  );
}
