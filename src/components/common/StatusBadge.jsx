const ROLE_STYLES = {
  SUPER_ADMIN: 'bg-navy-900 text-cyan-300 border-navy-800',
  BRANCH_ADMIN: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  TEAM_LEADER: 'bg-sky-50 text-sky-800 border-sky-200',
  EMPLOYEE: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STATUS_STYLES = {
  SUCCESS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DENIED: 'bg-amber-50 text-amber-700 border-amber-200',
  FAILURE: 'bg-red-50 text-red-700 border-red-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const RoleBadge = ({ role, label }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
      ROLE_STYLES[role] || ROLE_STYLES.EMPLOYEE
    }`}
  >
    {label || role}
  </span>
);

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
      STATUS_STYLES[status] || STATUS_STYLES.INACTIVE
    }`}
  >
    {status}
  </span>
);
