import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  FileText,
  UserCog,
  PhoneCall,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['SUPER_ADMIN', 'BRANCH_ADMIN', 'TEAM_LEADER', 'EMPLOYEE'],
  },
  {
    to: '/rbac',
    label: 'RBAC & Isolation',
    icon: ShieldCheck,
    roles: ['SUPER_ADMIN', 'BRANCH_ADMIN', 'TEAM_LEADER', 'EMPLOYEE'],
  },
  {
    to: '/audit-logs',
    label: 'Audit Logs',
    icon: FileText,
    roles: ['SUPER_ADMIN', 'BRANCH_ADMIN'],
  },
  {
    to: '/profile',
    label: 'Profile & Security',
    icon: UserCog,
    roles: ['SUPER_ADMIN', 'BRANCH_ADMIN', 'TEAM_LEADER', 'EMPLOYEE'],
  },
];

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy-900 text-white flex flex-col border-r border-navy-800 transition-transform duration-200 lg:translate-x-0 lg:static ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-navy-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
              <PhoneCall className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-base text-white">MY CONNECT</span>
              <span className="block text-[10px] uppercase tracking-widest text-cyan-400 font-semibold">
                Telecalling ERP
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Phase 1 — Core & RBAC
          </p>
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-cyan-500 text-navy-950 font-semibold shadow-sm shadow-cyan-500/20'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-navy-800">
          <div className="rounded-xl bg-navy-800/80 border border-navy-700 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              Data Scope
            </p>
            <p className="mt-1 text-xs text-slate-200 font-medium truncate">
              {user?.branch ? `${user.branch.name} (${user.branch.code})` : 'Organization-Wide'}
            </p>
            {user?.extension && (
              <p className="mt-0.5 text-[11px] text-slate-400">Ext: {user.extension}</p>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
