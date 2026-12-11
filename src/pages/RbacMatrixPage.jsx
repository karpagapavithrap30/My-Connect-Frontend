import { useState, useEffect } from 'react';
import { ShieldCheck, Check, Lock } from 'lucide-react';
import api from '../services/api';
import { RoleBadge } from '../components/common/StatusBadge';

const RbacMatrixPage = () => {
  const [matrixData, setMatrixData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/rbac/permissions')
      .then(({ data }) => setMatrixData(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load RBAC matrix'))
      .finally(() => setLoading(false));
  }, []);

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
      <div>
        <h1 className="text-2xl font-bold text-navy-900">RBAC & Branch Isolation Matrix</h1>
        <p className="mt-1 text-sm text-slate-500">
          Backend-enforced role permissions and branch data isolation boundaries.
        </p>
      </div>

      <div className="bg-navy-900 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">
              Active Session Enforcement
            </p>
            <p className="text-sm font-medium mt-0.5">
              Role: <span className="font-bold">{matrixData.currentUser.roleLabel}</span> • Scope:{' '}
              <span className="font-bold">{matrixData.currentUser.branchName}</span>
            </p>
          </div>
        </div>
        <span className="text-xs bg-navy-800 border border-navy-700 px-3 py-1.5 rounded-lg text-cyan-300 font-mono">
          {matrixData.currentUser.effectivePermissions.length} active permissions
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Permission Key</th>
                {matrixData.matrix.map((r) => (
                  <th key={r.role} className="px-4 py-3.5 font-semibold text-center">
                    <RoleBadge role={r.role} label={r.label} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrixData.allPermissions.map((perm) => (
                <tr key={perm} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-mono font-medium text-navy-900">{perm}</td>
                  {matrixData.matrix.map((r) => {
                    const allowed = r.permissions.includes(perm);
                    return (
                      <td key={r.role} className="px-4 py-3 text-center">
                        {allowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RbacMatrixPage;
