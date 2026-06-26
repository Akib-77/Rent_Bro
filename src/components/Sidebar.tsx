import React from 'react';
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Wallet,
  Megaphone,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  Home,
  Sun,
  Moon
} from 'lucide-react';
import { TabId } from '../types';

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tabId: TabId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  messName?: string;
  userProfile?: any;
  onLogout?: () => void;
  onLoginClick?: () => void;
}

export default function Sidebar({ 
  activeTab, 
  onTabChange, 
  theme, 
  onToggleTheme, 
  messName,
  userProfile,
  onLogout,
  onLoginClick
}: SidebarProps) {
  const menuItems = [
    { id: 'Dashboard' as TabId, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'Members' as TabId, label: 'Members', icon: Users },
    { id: 'Monthly Bill' as TabId, label: 'Monthly Bill', icon: FileText },
    { id: 'Payments' as TabId, label: 'Payments', icon: CreditCard },
    { id: 'Expenses' as TabId, label: 'Expenses', icon: Wallet },
    { id: 'Notice Board' as TabId, label: 'Notice Board', icon: Megaphone },
    { id: 'Reports' as TabId, label: 'Reports', icon: BarChart3 },
    { id: 'Settings' as TabId, label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-900 flex flex-col h-screen sticky top-0 shrink-0 select-none z-10 text-slate-300">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-900 bg-slate-900/40">
        <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Home className="w-5 h-5 fill-current" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight tracking-tight text-white truncate max-w-[140px]" title={messName || 'Niketon K'}>
            {messName || 'Niketon K'}
          </h1>
          <p className="text-xs text-indigo-400 font-semibold tracking-wider uppercase text-[10px]">Mess Management</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                isActive
                  ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400 shadow-xs shadow-indigo-500/5'
                  : 'border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4.5 h-4.5 ${
                    isActive ? 'text-indigo-400' : 'text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Manager Card */}
      <div className="p-4 border-t border-slate-900 bg-slate-900/20 space-y-4">
        <div className="flex items-center justify-between p-2 px-3 rounded-2xl bg-slate-900/40 border border-slate-900">
          <div className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
            <span className="text-xs font-semibold text-slate-400">Appearance</span>
          </div>
          <button
            onClick={onToggleTheme}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer text-[11px] font-bold"
            title="Toggle Light or Dark theme"
          >
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>

        {userProfile ? (
          <>
            <div className="flex items-center justify-between p-2 rounded-2xl hover:bg-slate-900/60 transition-colors cursor-pointer group border border-transparent hover:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={userProfile.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(userProfile.email || 'seed')}`}
                    alt="User Avatar"
                    className="w-10 h-10 rounded-full object-cover border border-slate-800"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate max-w-[120px]">{userProfile.displayName || 'Boarder'}</p>
                  <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">Workspace Owner</p>
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-400 hover:text-rose-400 rounded-xl hover:bg-rose-500/10 transition-colors border border-transparent hover:border-rose-500/20 cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5 text-slate-500 group-hover:text-rose-400 transition-colors" />
              <span>Log Out</span>
            </button>
          </>
        ) : (
          <>
            <div className="p-3 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl text-center space-y-2">
              <p className="text-[10px] text-indigo-300 font-medium">You are in Demo Mode</p>
              <button
                onClick={onLoginClick}
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Sign In to Sync
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
