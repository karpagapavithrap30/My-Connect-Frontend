import { useState } from 'react';
import { KeyRound, UserCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from '../components/common/StatusBadge';

const ProfilePage = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.patch('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      addToast(data.message || 'Password updated', 'success');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Profile & Security</h1>
        <p className="mt-1 text-sm text-slate-500">
          Account details, assigned branch extension, and credential management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-cyan-400 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy-900">{user?.name}</h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50">
              <dt className="text-slate-500">Role</dt>
              <dd className="mt-1">
                <RoleBadge role={user?.role} label={user?.roleLabel} />
              </dd>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <dt className="text-slate-500">PBX Extension</dt>
              <dd className="mt-1 font-mono font-bold text-navy-900">
                {user?.extension || 'Not Assigned'}
              </dd>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <dt className="text-slate-500">Branch</dt>
              <dd className="mt-1 font-semibold text-navy-900">
                {user?.branch ? `${user.branch.name} (${user.branch.code})` : 'All Branches'}
              </dd>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <dt className="text-slate-500">Team</dt>
              <dd className="mt-1 font-semibold text-navy-900">
                {user?.team?.name || 'Organization Level'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-cyan-600" />
            <h2 className="text-base font-bold text-navy-900">Change Password</h2>
          </div>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
