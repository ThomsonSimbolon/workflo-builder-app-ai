'use client';

import { Card } from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import { Search, UserPlus, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AdminService } from '@/services/admin';
import { User } from '@/types/user';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store/store';
import { addToast } from '@/lib/store/slices/uiSlice';

export default function UsersPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Pending role change (for confirmation dialog)
  const [pendingChange, setPendingChange] = useState<{ userId: string; newRole: string } | null>(null);

  // Invite User State
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', password: '', role: 'VIEWER' });
  const [inviteError, setInviteError] = useState('');

  // Delete User State
  const [pendingDelete, setPendingDelete] = useState<{ userId: string; userName: string } | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
      setLoading(true);
      try {
          const data = await AdminService.getUsers(page, 10, searchTerm);
          const list = Array.isArray(data?.users) ? data.users : (Array.isArray(data) ? data : []);
          setUsers(list);
          setTotal(data?.total || list.length);
      } catch (error) {
          console.error('Failed to fetch users', error);
          setUsers([]);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, searchTerm]);

  const handleRoleChange = async (userId: string, newRole: string) => {
      setUpdatingId(userId);
      setPendingChange(null);
      setConfirmOpen(false);
      try {
          await AdminService.updateUserRole(userId, newRole);
          setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
          dispatch(addToast({ type: 'success', title: 'Role Updated', message: `User role successfully updated to ${newRole}.` }));
      } catch (error: any) {
          console.error('Failed to update role', error);
          dispatch(addToast({ type: 'error', title: 'Error', message: error?.message || 'Failed to update user role.' }));
      } finally {
          setUpdatingId(null);
      }
  };

  // Role change confirmation
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSelectChange = (userId: string, newRole: string) => {
      const user = users.find(u => u.id === userId);
      if (!user || user.role === newRole) return;
      setPendingChange({ userId, newRole });
      setConfirmOpen(true);
  };

  const handleInviteSubmit = async () => {
      setInviteError('');

      if (!inviteForm.name.trim() || !inviteForm.email.trim() || !inviteForm.password.trim()) {
          setInviteError('All fields are required.');
          return;
      }

      if (inviteForm.password.length < 6) {
          setInviteError('Password must be at least 6 characters.');
          return;
      }

      setInviteLoading(true);
      try {
          const savedName = inviteForm.name;
          const savedRole = inviteForm.role;
          await AdminService.inviteUser(inviteForm);
          setInviteOpen(false);
          setInviteForm({ name: '', email: '', password: '', role: 'VIEWER' });
          fetchUsers();
          dispatch(addToast({ type: 'success', title: 'User Created', message: `User "${savedName}" has been created with role ${savedRole}.` }));
      } catch (error: any) {
          setInviteError(error?.message || 'Failed to create user. Please try again.');
      } finally {
          setInviteLoading(false);
      }
  };

  const handleDeleteUser = async () => {
      if (!pendingDelete) return;
      setDeleting(true);
      try {
          await AdminService.deleteUser(pendingDelete.userId);
          setDeleteModalOpen(false);
          const deletedName = pendingDelete.userName;
          setPendingDelete(null);
          fetchUsers();
          dispatch(addToast({ type: 'success', title: 'User Deleted', message: `User "${deletedName}" has been deleted successfully.` }));
      } catch (error: any) {
          setDeleteModalOpen(false);
          dispatch(addToast({ type: 'error', title: 'Error', message: error?.message || 'Failed to delete user.' }));
      } finally {
          setDeleting(false);
      }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-white">Users & Roles</h1>
           <p className="text-slate-400 text-sm">Manage user access and permissions.</p>
        </div>
        <button 
          onClick={() => setInviteOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-sm transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Invite User
        </button>
      </div>

      <Card className="bg-slate-900/50 border-white/5 backdrop-blur-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                    type="text" 
                    placeholder="Search users..." 
                    className="w-full bg-slate-950 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setPage(1);
                    }}
                />
            </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/50 text-slate-400 uppercase text-xs font-medium">
                    <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Created At</th>
                        <th className="px-6 py-4">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {loading ? (
                        <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">Loading users...</td></tr>
                    ) : users.length === 0 ? (
                        <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">No users found.</td></tr>
                    ) : users.map((user) => (
                        <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-500/30">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-medium text-slate-200">{user.name}</div>
                                        <div className="text-slate-500 text-xs">{user.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <select 
                                    className={`bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs font-medium cursor-pointer focus:ring-1 focus:ring-blue-500 outline-none ${
                                        user.role === 'ADMIN' ? 'text-purple-400' : 'text-slate-300'
                                    }`}
                                    value={user.role}
                                    onChange={(e) => handleSelectChange(user.id, e.target.value)}
                                    disabled={updatingId === user.id}
                                >
                                    <option value="VIEWER" className="bg-slate-900 text-slate-300">VIEWER</option>
                                    <option value="EXECUTOR" className="bg-slate-900 text-slate-300">EXECUTOR</option>
                                    <option value="EDITOR" className="bg-slate-900 text-slate-300">EDITOR</option>
                                    <option value="ADMIN" className="bg-slate-900 text-purple-400">ADMIN</option>
                                </select>
                                {updatingId === user.id && <span className="ml-2 text-xs text-slate-500">...</span>}
                            </td>
                            <td className="px-6 py-4 text-slate-400">
                                {new Date(user.createdAt!).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                                <button
                                    onClick={() => {
                                        setPendingDelete({ userId: user.id, userName: user.name });
                                        setDeleteModalOpen(true);
                                    }}
                                    className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors group/del"
                                    title="Delete user"
                                >
                                    <Trash2 size={16} className="text-slate-500 group-hover/del:text-red-400" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        
        {/* Pagination Info */}
        <div className="p-4 border-t border-white/5 text-xs text-slate-500 flex justify-between items-center">
            <span>Showing {Math.min((page - 1) * 10 + 1, total)}-{Math.min(page * 10, total)} of {total} users</span>
            <div className="flex gap-2">
                <button 
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-50"
                >
                    Previous
                </button>
                <button 
                    disabled={page * 10 >= total}
                    onClick={() => setPage(p => p + 1)}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </div>
      </Card>

      {/* Role Change Confirmation Modal */}
      <Modal
        isOpen={confirmOpen}
        onClose={() => { setConfirmOpen(false); setPendingChange(null); }}
        title="Confirm Role Change"
      >
        {pendingChange && (
          <>
            <p className="text-slate-300">
              Are you sure you want to change this user&apos;s role from{' '}
              <span className="font-semibold text-white">{users.find(u => u.id === pendingChange.userId)?.role}</span>{' '}
              to <span className="font-semibold text-white">{pendingChange.newRole}</span>? This action will be logged.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => { setConfirmOpen(false); setPendingChange(null); }}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRoleChange(pendingChange.userId, pendingChange.newRole)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 transition-colors"
              >
                Confirm
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* Invite User Modal */}
      <Modal
        isOpen={inviteOpen}
        onClose={() => { setInviteOpen(false); setInviteError(''); }}
        title="Invite New User"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
            <input
              type="text"
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
              placeholder="e.g. John Doe"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
            <input
              type="email"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
              placeholder="e.g. john@company.com"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Temporary Password</label>
            <input
              type="text"
              value={inviteForm.password}
              onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50"
              placeholder="Min. 6 characters"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Role</label>
            <select
              value={inviteForm.role}
              onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
              className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50"
            >
              <option value="VIEWER">VIEWER</option>
              <option value="EXECUTOR">EXECUTOR</option>
              <option value="EDITOR">EDITOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          {inviteError && (
            <p className="text-red-400 text-xs">{inviteError}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => { setInviteOpen(false); setInviteError(''); }}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleInviteSubmit}
              disabled={inviteLoading}
              className="rounded-lg px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 transition-colors disabled:opacity-50"
            >
              {inviteLoading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setPendingDelete(null); }}
        title="Delete User"
      >
        <p className="text-slate-300">
          Are you sure you want to delete <span className="font-semibold text-white">{pendingDelete?.userName}</span>? This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => { setDeleteModalOpen(false); setPendingDelete(null); }}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteUser}
            disabled={deleting}
            className="rounded-lg px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition-colors disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete User'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
