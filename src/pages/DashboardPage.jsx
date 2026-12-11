import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Users,
  Layers,
  ShieldCheck,
  Phone,
  Ban,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/common/StatCard';
import { RoleBadge, StatusBadge } from '../components/common/StatusBadge';

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = selectedBranchId ? `?branchId=${selectedBranchId}` : '';
      const res = await api.get(`/dashboard/summary${query}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard summary');
    } finally {
      setLoading(false);
    }
  }, [selectedBranchId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-navy-900">
              {user?.roleLabel} Dashboard
            </h1>
            <RoleBadge role={user?.role} label={user?.roleLabel} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Scope: <span className="font-semibold text-slate-700">{data?.scope}</span> —{' '}
            {user?.branch ? `${user.branch.name} (${user.branch.city})` : data?.organization?.name}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {user?.role === 'SUPER_ADMIN' && data?.branches?.length > 0 && (
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">All Branches</option>
              {data.branches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={fetchDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-600" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* SUPER ADMIN VIEW */}
      {data?.scope === 'ORGANIZATION' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Active Branches"
              value={data.stats.totalBranches}
              subtitle="Multi-branch network"
              icon={Building2}
              accent="navy"
            />
            <StatCard
              title="Departments"
              value={data.stats.totalDepartments}
              subtitle="Across selected scope"
              icon={Layers}
            />
            <StatCard
              title="Telecalling Teams"
              value={data.stats.totalTeams}
              subtitle="Operational pods"
              icon={ShieldCheck}
            />
            <StatCard
              title="Total Users"
              value={data.stats.totalUsers}
              subtitle="RBAC authenticated accounts"
              icon={Users}
              accent="navy"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-bold text-navy-900">Branch Directory Overview</h2>
                <span className="text-xs text-slate-500">{data.branches.length} branches</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Branch</th>
                      <th className="px-6 py-3 font-semibold">City</th>
                      <th className="px-6 py-3 font-semibold">Ext Prefix</th>
                      <th className="px-6 py-3 font-semibold">Teams</th>
                      <th className="px-6 py-3 font-semibold">Users</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.branches.map((branch) => (
                      <tr key={branch._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-semibold text-navy-900">
                          {branch.name}{' '}
                          <span className="text-xs font-mono text-cyan-700">({branch.code})</span>
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">{branch.city}</td>
                        <td className="px-6 py-3.5 font-mono text-xs text-slate-700">
                          {branch.extensionPrefix}xx
                        </td>
                        <td className="px-6 py-3.5 text-slate-700">{branch.teamCount}</td>
                        <td className="px-6 py-3.5 text-slate-700">{branch.employeeCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="text-sm font-bold text-navy-900">Recent Security Activity</h2>
              <div className="space-y-3">
                {data.recentAudits.map((log) => (
                  <div key={log._id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-navy-900">{log.action}</span>
                      <StatusBadge status={log.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 truncate">{log.actorEmail || 'System'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* BRANCH ADMIN VIEW */}
      {data?.scope === 'BRANCH' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Branch Code"
              value={data.branch?.code}
              subtitle={data.branch?.city}
              icon={Building2}
              accent="navy"
            />
            <StatCard
              title="Departments"
              value={data.stats.totalDepartments}
              subtitle="Branch departments"
              icon={Layers}
            />
            <StatCard
              title="Teams"
              value={data.stats.totalTeams}
              subtitle="Isolated to this branch"
              icon={ShieldCheck}
            />
            <StatCard
              title="Branch Staff"
              value={data.stats.totalEmployees}
              subtitle={`${data.stats.activeEmployees} active`}
              icon={Users}
              accent="navy"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-navy-900">
                Branch Members ({data.branch?.name})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Name</th>
                    <th className="px-6 py-3 font-semibold">Email</th>
                    <th className="px-6 py-3 font-semibold">Role</th>
                    <th className="px-6 py-3 font-semibold">Extension</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-semibold text-navy-900">{u.name}</td>
                      <td className="px-6 py-3.5 text-slate-600">{u.email}</td>
                      <td className="px-6 py-3.5">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-700">
                        {u.extension || '—'}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TEAM LEADER VIEW */}
      {data?.scope === 'TEAM' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Assigned Team"
              value={data.team?.name || 'Unassigned'}
              subtitle={data.branch?.name}
              icon={ShieldCheck}
              accent="navy"
            />
            <StatCard
              title="Team Agents"
              value={data.stats.teamMembers}
              subtitle={`${data.stats.activeMembers} active`}
              icon={Users}
            />
            <StatCard
              title="Branch Scope"
              value={data.branch?.code}
              subtitle="Strict branch isolation"
              icon={Building2}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-navy-900">Team Members</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Agent</th>
                    <th className="px-6 py-3 font-semibold">Email</th>
                    <th className="px-6 py-3 font-semibold">Extension</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.members.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-semibold text-navy-900">{m.name}</td>
                      <td className="px-6 py-3.5 text-slate-600">{m.email}</td>
                      <td className="px-6 py-3.5 font-mono text-xs text-cyan-700 font-semibold">
                        {m.extension}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={m.isActive ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* EMPLOYEE VIEW */}
      {data?.scope === 'PERSONAL' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="My Extension"
            value={data.stats.extension}
            subtitle="Unique agent PBX ext"
            icon={Phone}
            accent="navy"
          />
          <StatCard
            title="Branch"
            value={data.stats.branchCode}
            subtitle={data.profile?.branchId?.name}
            icon={Building2}
          />
          <StatCard
            title="Team"
            value={data.stats.teamName}
            subtitle={data.profile?.departmentId?.name || 'Sales Desk'}
            icon={Users}
          />
          <StatCard
            title="Recording Access"
            value="Restricted"
            subtitle="Admin-only policy enforced"
            icon={Ban}
          />
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
