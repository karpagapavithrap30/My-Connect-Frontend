import { Menu, LogOut, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RoleBadge } from '../common/StatusBadge';

const Topbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();

  const handleLogout = async () => {
    await logout();
    addToast('Signed out securely', 'info');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
          <Building2 className="w-3.5 h-3.5 text-cyan-600" />
          <span>{user?.organization?.name || 'MY CONNECT Enterprise'}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-sm font-semibold text-navy-900">{user?.name}</span>
          <span className="text-xs text-slate-500">{user?.email}</span>
        </div>
        <RoleBadge role={user?.role} label={user?.roleLabel} />
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-navy-900 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
