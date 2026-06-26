import React, { useState, useEffect } from 'react';
import {
  Plus,
  Copy,
  Edit,
  Printer,
  Download,
  CheckCircle,
  Menu,
  X,
  Lock,
  Megaphone,
  PlusCircle,
  TrendingUp,
  Receipt,
  UserCheck,
  Smartphone,
  Info,
  LayoutDashboard,
  Users,
  FileText,
  Wallet,
  Sun,
  Moon,
  Grid,
  Sparkles
} from 'lucide-react';
import { TabId, MemberBill } from './types';
import { INITIAL_MEMBERS, MONTHS, YEARS, calculateMemberTotal } from './data';
import Sidebar from './components/Sidebar';
import OverviewCards from './components/OverviewCards';
import BillTable from './components/BillTable';
import ChartsAndSummaries from './components/ChartsAndSummaries';
import MemberModals from './components/MemberModals';
import BulkEditModal from './components/BulkEditModal';
import { generateMonthlyBillPdf } from './utils/pdf';

// High-fidelity skeleton loading placeholder component for premium page transitions
function SkeletonLoader({ tab }: { tab: TabId }) {
  return (
    <div className="space-y-6 animate-pulse select-none">
      {tab === 'Monthly Bill' ? (
        <div className="space-y-6">
          {/* Skeletons for 6 Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-800 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-2.5 bg-slate-800 rounded-full w-12" />
                  <div className="h-4 bg-slate-800 rounded-full w-20" />
                  <div className="h-2 bg-slate-800 rounded-full w-16" />
                </div>
              </div>
            ))}
          </div>

          {/* Skeletons for BillTable (filters and card/rows) */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 space-y-4">
            <div className="h-10 bg-slate-800/40 rounded-xl w-full" />
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="border border-slate-800/60 p-4 rounded-xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-850" />
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-850 rounded-full w-24" />
                      <div className="h-2 bg-slate-850 rounded-full w-12" />
                    </div>
                  </div>
                  <div className="h-4 bg-slate-850 rounded-full w-16" />
                  <div className="h-8 bg-slate-850 rounded-xl w-24" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : tab === 'Dashboard' ? (
        <div className="space-y-6">
          {/* Banner Skeleton */}
          <div className="h-16 bg-slate-900/40 border border-slate-800 rounded-2xl" />
          {/* Dashboard Blocks Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/20 space-y-4 h-48">
              <div className="h-3.5 bg-slate-800 rounded-full w-32" />
              <div className="grid grid-cols-3 gap-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-slate-800 rounded-xl" />
                ))}
              </div>
            </div>
            <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/20 space-y-4 h-48">
              <div className="h-3.5 bg-slate-850 rounded-full w-32" />
              <div className="h-10 bg-slate-850 rounded-xl" />
              <div className="h-10 bg-slate-850 rounded-xl" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="h-6 bg-slate-800 rounded-full w-48 mb-6" />
          <div className="border border-slate-800 rounded-2xl p-6 bg-slate-900/20 space-y-4">
            <div className="h-3 bg-slate-800 rounded-full w-3/4" />
            <div className="h-3 bg-slate-800 rounded-full w-1/2" />
            <div className="h-3 bg-slate-800 rounded-full w-5/6" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('Monthly Bill');
  const [members, setMembers] = useState<MemberBill[]>(() => {
    const saved = localStorage.getItem('niketon_k_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });
  const [isLoading, setIsLoading] = useState(false);

  // Appearance / Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('niketon_k_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('niketon_k_theme', nextTheme);
    showNotification(`Switched to ${nextTheme === 'dark' ? 'Dark' : 'Light'} Mode workspace!`);
  };

  // Mess Settings State
  const [messName, setMessName] = useState(() => {
    return localStorage.getItem('niketon_k_mess_name') || 'Niketon K Mess';
  });
  const [paymentMethod, setPaymentMethod] = useState(() => {
    return localStorage.getItem('niketon_k_payment_method') || 'bKash / Cash / Rocket';
  });
  const [managerEmail, setManagerEmail] = useState(() => {
    return localStorage.getItem('niketon_k_manager_email') || 'akibhossainrahul69@gmail.com';
  });
  const [currencyIcon, setCurrencyIcon] = useState(() => {
    return localStorage.getItem('niketon_k_currency_icon') || '৳ (Bangladesh Taka)';
  });

  // Temporary Form States for Settings
  const [formMessName, setFormMessName] = useState(messName);
  const [formPaymentMethod, setFormPaymentMethod] = useState(paymentMethod);
  const [formManagerEmail, setFormManagerEmail] = useState(managerEmail);
  const [formCurrencyIcon, setFormCurrencyIcon] = useState(currencyIcon);

  // Keep form states in sync with settings state when activeTab changes
  useEffect(() => {
    if (activeTab === 'Settings') {
      setFormMessName(messName);
      setFormPaymentMethod(paymentMethod);
      setFormManagerEmail(managerEmail);
      setFormCurrencyIcon(currencyIcon);
    }
  }, [activeTab, messName, paymentMethod, managerEmail, currencyIcon]);

  // Save Settings handler
  const handleSaveSettings = () => {
    setMessName(formMessName);
    setPaymentMethod(formPaymentMethod);
    setManagerEmail(formManagerEmail);
    setCurrencyIcon(formCurrencyIcon);
    localStorage.setItem('niketon_k_mess_name', formMessName);
    localStorage.setItem('niketon_k_payment_method', formPaymentMethod);
    localStorage.setItem('niketon_k_manager_email', formManagerEmail);
    localStorage.setItem('niketon_k_currency_icon', formCurrencyIcon);
    showNotification('Mess configuration settings saved successfully!');
  };

  // Month & Year state
  const [selectedMonth, setSelectedMonth] = useState('July');
  const [selectedYear, setSelectedYear] = useState(2026);
  const [isLocked, setIsLocked] = useState(false);

  // Simulated rapid tab/month transition loadings for slick iOS/Android fluid feel
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [activeTab, selectedMonth]);

  // Responsive mobile sidebar
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modal triggers
  const [editMember, setEditMember] = useState<MemberBill | null>(null);
  const [viewMember, setViewMember] = useState<MemberBill | null>(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isBulkEditing, setIsBulkEditing] = useState(false);

  // Success message alert banner
  const [notification, setNotification] = useState<string | null>(null);

  // Persist members state
  useEffect(() => {
    localStorage.setItem('niketon_k_members', JSON.stringify(members));
  }, [members]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Lock toggle handler
  const handleToggleLock = () => {
    setIsLocked(!isLocked);
    showNotification(isLocked ? 'Month has been unlocked successfully!' : 'Month has been locked. Editing is disabled.');
  };

  // Member saving handlers
  const handleSaveEdit = (updatedMember: MemberBill) => {
    setMembers(members.map((m) => (m.id === updatedMember.id ? updatedMember : m)));
    setEditMember(null);
    showNotification(`Successfully updated billing details for ${updatedMember.name}`);
  };

  const handleSaveAdd = (newMemberData: Omit<MemberBill, 'id'>) => {
    const newId = members.length > 0 ? Math.max(...members.map((m) => m.id)) + 1 : 1;
    const newMember: MemberBill = {
      ...newMemberData,
      id: newId
    };
    setMembers([...members, newMember]);
    setIsAddingMember(false);
    showNotification(`Successfully added new member: ${newMember.name}`);
  };

  // Copy Previous Month Action
  const handleCopyPreviousMonth = () => {
    showNotification(`Successfully copied previous month's bill structure to ${selectedMonth} ${selectedYear}!`);
  };

  // Bulk Edit Trigger
  const handleBulkEdit = () => {
    if (isLocked) {
      showNotification('Cannot perform bulk edit while the month is locked.');
      return;
    }
    setIsBulkEditing(true);
  };

  const handleSaveBulkEdit = (updatedMembers: MemberBill[]) => {
    setMembers(updatedMembers);
    setIsBulkEditing(false);
    showNotification('Successfully saved bulk billing spreadsheet updates for all members.');
  };

  // Delete/Clear all members for demonstration
  const handleResetDemo = () => {
    if (window.confirm('Are you sure you want to reset demo data back to the default design clone?')) {
      localStorage.removeItem('niketon_k_members');
      setMembers(INITIAL_MEMBERS);
      setIsLocked(false);
      setSelectedMonth('July');
      setSelectedYear(2026);
      showNotification('Demo database restored back to original reference values.');
    }
  };

  return (
    <div className={`flex min-h-screen font-sans relative overflow-hidden transition-all duration-300 ${
      theme === 'light' ? 'light bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      
      {/* Dynamic Success Notification Badge */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4.5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 animate-fade-in-up">
          <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs font-bold font-display">{notification}</span>
        </div>
      )}

      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} theme={theme} onToggleTheme={toggleTheme} messName={messName} />
      </div>

      {/* Mobile Drawer Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative z-50 animate-slide-right">
            <Sidebar
              activeTab={activeTab}
              onTabChange={(tab) => {
                setActiveTab(tab);
                setMobileSidebarOpen(false);
              }}
              theme={theme}
              onToggleTheme={toggleTheme}
              messName={messName}
            />
          </div>
        </div>
      )}

      {/* Primary Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* Mobile Top Header Bar */}
        <header className="lg:hidden h-14 bg-slate-900 text-white flex items-center justify-between px-4 shrink-0 shadow-md border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-md tracking-tight">{messName}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer border border-slate-800/60"
              title="Toggle Appearance"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 fill-amber-400/10" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400 fill-indigo-400/10" />
              )}
            </button>
            <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-full font-semibold">
              {selectedMonth} {selectedYear}
            </span>
          </div>
        </header>

        {/* Inner Panel Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto pb-32 lg:pb-12">
          
          {/* Main Top Actions Header */}
          <section className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-5 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-2xl sm:text-3xl tracking-tight text-white">
                  {activeTab === 'Monthly Bill' ? 'Monthly Bill & Payments' : activeTab}
                </h2>
                {isLocked && (
                  <span className="inline-flex items-center gap-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                    <Lock className="w-3 h-3 fill-rose-500/10" />
                    Locked
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
                {activeTab === 'Monthly Bill'
                  ? 'Manage monthly bills, payments and dues for all members.'
                  : `Explore and configure your mess ${activeTab.toLowerCase()} data settings.`}
              </p>
            </div>

            {/* Render date selection and action buttons if on Monthly Bill tab */}
            {activeTab === 'Monthly Bill' && (
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Month Dropdown */}
                <div className="relative">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="pl-3.5 pr-8 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm font-bold text-slate-200 shadow-sm appearance-none cursor-pointer focus:outline-hidden focus:border-indigo-500"
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m} className="bg-slate-900 text-white">
                        📅 {m}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Dropdown */}
                <div className="relative">
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="pl-3.5 pr-8 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm font-bold text-slate-200 shadow-sm appearance-none cursor-pointer focus:outline-hidden focus:border-indigo-500"
                  >
                    {YEARS.map((y) => (
                      <option key={y} value={y} className="bg-slate-900 text-white">
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick actions row */}
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <button
                    onClick={handleCopyPreviousMonth}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-800 bg-slate-900 text-indigo-400 hover:bg-slate-800 hover:text-indigo-300 transition-colors shrink-0"
                    title="Copy Bills From Last Month"
                  >
                    Copy Previous Month
                  </button>

                  <button
                    onClick={handleBulkEdit}
                    disabled={isLocked}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
                      isLocked
                        ? 'border-slate-850 bg-slate-900/40 text-slate-600 cursor-not-allowed'
                        : 'border-slate-800 bg-slate-900 text-indigo-400 hover:bg-slate-800 hover:text-indigo-300'
                    }`}
                    title="Bulk Edit All Records"
                  >
                    Bulk Edit
                  </button>

                  <button
                    onClick={() => {
                      if (isLocked) {
                        showNotification('Cannot add members while the month is locked.');
                        return;
                      }
                      setIsAddingMember(true);
                    }}
                    disabled={isLocked}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 transition-all shrink-0`}
                    style={{ border: '2px solid rgba(239, 68, 68, 0.4)' }}
                    title="Create New Member Account"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Member</span>
                  </button>

                  <button
                    onClick={() => {
                      if (isLocked) {
                        showNotification('Cannot create new bills while the month is locked.');
                        return;
                      }
                      setIsAddingMember(true);
                    }}
                    disabled={isLocked}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all shrink-0 ${
                      isLocked
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-500 shadow-sm shadow-emerald-500/10'
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Create New Bill</span>
                  </button>

                  {/* Print is replaced by professional Download PDF as requested */}
                  <button
                    onClick={() => {
                      generateMonthlyBillPdf({
                        members,
                        selectedMonth,
                        messName
                      });
                      showNotification('Successfully downloaded all members billing PDF ledger!');
                    }}
                    className="flex items-center gap-1.5 p-2 px-3 border border-slate-800 text-indigo-400 bg-slate-900 hover:text-white hover:bg-indigo-600 hover:border-indigo-600 rounded-xl transition-all shrink-0 cursor-pointer text-xs font-bold font-sans"
                    title="Download All Members PDF"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Download PDF</span>
                  </button>
                  
                  <button
                    onClick={handleResetDemo}
                    className="p-2 border border-slate-800 text-slate-400 bg-slate-900 hover:text-white hover:bg-slate-850 rounded-xl transition-colors shrink-0"
                    title="Restore Default design Clone state"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M3 21v-5h5" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* MAIN TAB SWITCH ROUTER PANEL */}
          {isLoading ? (
            <SkeletonLoader tab={activeTab} />
          ) : activeTab === 'Monthly Bill' ? (
            <div className="space-y-6">
              {/* Dynamic Metric overview cards */}
              <OverviewCards members={members} />

              {/* Central spreadsheet bills table with lock parameters */}
              <BillTable
                members={members}
                onEdit={setEditMember}
                onView={setViewMember}
                isLocked={isLocked}
                onToggleLock={handleToggleLock}
              />

              {/* Bottom charts (recharts clone), stats, and printable actions */}
              <ChartsAndSummaries
                members={members}
                selectedMonth={selectedMonth}
                messName={messName}
                showNotification={showNotification}
              />
            </div>
          ) : (
            /* COMPREHENSIVE SECONDARY TAB SUBVIEWS to make the applet feel fully mature */
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs animate-fade-in space-y-6">
              
              {activeTab === 'Dashboard' && (
                <div className="space-y-6">
                  <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center gap-3.5 text-indigo-200">
                    <Info className="w-5 h-5 text-indigo-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold">
                      Welcome back, Mess Manager! This is your overview cockpit. Go to the <span className="font-bold underline cursor-pointer text-indigo-300 hover:text-indigo-200" onClick={() => setActiveTab('Monthly Bill')}>Monthly Bill</span> tab to view the complete pixel-perfect design clone.
                    </span>
                  </div>

                  <OverviewCards members={members} />

                  {/* Interactive Feature Map Directory */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <Grid className="w-4 h-4" />
                      </div>
                      <h3 className="font-display font-bold text-sm text-white">Interactive Feature Map Directory</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      <div
                        onClick={() => setActiveTab('Monthly Bill')}
                        className="group border border-slate-800/80 p-4 rounded-2xl bg-slate-950/30 hover:bg-slate-950/60 hover:border-indigo-500/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 h-full"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                              <FileText className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-xs text-white group-hover:text-indigo-400 transition-colors">Monthly Bill</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Spreadsheet bills table to manage rent, utilities, water, gas, maid, and trash charges.
                          </p>
                        </div>
                        <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider group-hover:underline flex items-center gap-1">
                          Open Sheets &rarr;
                        </span>
                      </div>

                      <div
                        onClick={() => setActiveTab('Members')}
                        className="group border border-slate-800/80 p-4 rounded-2xl bg-slate-950/30 hover:bg-slate-950/60 hover:border-emerald-500/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 h-full"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                              <Users className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-xs text-white group-hover:text-emerald-400 transition-colors">Boarders Directory</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Register new boarders with custom details, update profiles, and track membership IDs.
                          </p>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider group-hover:underline flex items-center gap-1">
                          Open Boarders &rarr;
                        </span>
                      </div>

                      <div
                        onClick={() => {
                          if (isLocked) {
                            showNotification('Cannot perform bulk edit while the month is locked.');
                          } else {
                            setIsBulkEditing(true);
                          }
                        }}
                        className="group border border-slate-800/80 p-4 rounded-2xl bg-slate-950/30 hover:bg-slate-950/60 hover:border-purple-500/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 h-full"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-xs text-white group-hover:text-purple-400 transition-colors">Bulk Edit Sheet</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Open bulk editor spreadsheet to update bills for all members simultaneously with live autosave.
                          </p>
                        </div>
                        <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider group-hover:underline flex items-center gap-1">
                          Launch Editor &rarr;
                        </span>
                      </div>

                      <div
                        onClick={() => setActiveTab('Payments')}
                        className="group border border-slate-800/80 p-4 rounded-2xl bg-slate-950/30 hover:bg-slate-950/60 hover:border-amber-500/30 transition-all cursor-pointer flex flex-col justify-between space-y-4 h-full"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
                              <Wallet className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-xs text-white group-hover:text-amber-400 transition-colors">Payments Registry</span>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Audit bKash payment logs, reference transactions, and track partial or paid boarder balances.
                          </p>
                        </div>
                        <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider group-hover:underline flex items-center gap-1">
                          Open Registry &rarr;
                        </span>
                      </div>

                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40 space-y-3">
                      <h4 className="text-sm font-bold text-white">Quick Meal Overview</h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="p-3 rounded-xl bg-slate-900 text-center border border-slate-800/60">
                          <span className="text-xs text-slate-400 block font-medium">Breakfast</span>
                          <span className="text-lg font-bold text-white">12 Meals</span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900 text-center border border-slate-800/60">
                          <span className="text-xs text-slate-400 block font-medium">Lunch</span>
                          <span className="text-lg font-bold text-white">22 Meals</span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-900 text-center border border-slate-800/60">
                          <span className="text-xs text-slate-400 block font-medium">Dinner</span>
                          <span className="text-lg font-bold text-white">24 Meals</span>
                        </div>
                      </div>
                    </div>

                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40 space-y-3">
                      <h4 className="text-sm font-bold text-white">Recent Notices</h4>
                      <div className="space-y-2">
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-2.5 text-xs text-amber-200">
                          <Megaphone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold">Next Month Grocery Advance due on 28th!</p>
                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Published 2 hours ago</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Members' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg text-white">Active Mess Boarders ({members.length})</h3>
                    <button
                      onClick={() => setIsAddingMember(true)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Boarder</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {members.map((m) => (
                      <div key={m.id} className="border border-slate-800 p-4 rounded-2xl flex items-center gap-4 bg-slate-950/40 hover:border-slate-700 transition-all">
                        <img src={m.avatar} alt={m.name} className="w-12 h-12 rounded-full object-cover border border-slate-800" />
                        <div>
                          <p className="font-bold text-white text-sm">{m.name}</p>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">Active Mess Member</p>
                          <span className="inline-block mt-2 px-2 py-0.5 text-[9px] font-bold bg-slate-900 text-slate-400 rounded-full border border-slate-800">ID: 00{m.id}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'Payments' && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">Payment Collection Registry</h3>
                  
                  <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/40">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-900 border-b border-slate-800 font-bold text-slate-400">
                        <tr>
                          <th className="p-3">Reference</th>
                          <th className="p-3">Member</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Method</th>
                          <th className="p-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40 font-medium text-slate-300">
                        {members.filter(m => m.paid > 0).map((m, i) => (
                          <tr key={i} className="hover:bg-slate-900/20">
                            <td className="p-3 font-mono text-xs text-slate-500">TXN-{1024 + m.id}</td>
                            <td className="p-3 font-bold text-white">{m.name}</td>
                            <td className="p-3">Monthly Rent & Utility</td>
                            <td className="p-3"><span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-md font-bold text-[10px] border border-indigo-500/20">bKash</span></td>
                            <td className="p-3 text-right font-bold text-emerald-400">৳{m.paid.toLocaleString('en-US')}</td>
                          </tr>
                        ))}
                        {members.filter(m => m.paid > 0).length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-slate-500">No payment transactions registered this month.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'Expenses' && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">General Mess Expenses Breakdown</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40">
                      <h4 className="font-bold text-sm text-slate-200 mb-3">Add Custom Mess Expense</h4>
                      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); alert('Expense added!'); }}>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Expense Item Name</label>
                          <input type="text" placeholder="e.g. Rice & Potato Bazar" className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-400 block mb-1">Amount (৳)</label>
                            <input type="number" placeholder="৳" className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500" />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-400 block mb-1">Category</label>
                            <select className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer">
                              <option className="bg-slate-900 text-white">Grocery</option>
                              <option className="bg-slate-900 text-white">Gas / Utility</option>
                              <option className="bg-slate-900 text-white">Maid</option>
                              <option className="bg-slate-900 text-white">Other</option>
                            </select>
                          </div>
                        </div>
                        <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-indigo-500 transition-colors">Register Expense</button>
                      </form>
                    </div>

                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40 space-y-3">
                      <h4 className="font-bold text-sm text-slate-200">Recent Expenditure Audit</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-medium p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
                          <div>
                            <p className="font-bold text-white">Weekly Grocery Bazar</p>
                            <p className="text-[9px] text-slate-500">Grocery • 24 Jun 2026</p>
                          </div>
                          <span className="font-bold text-rose-400">৳3,450</span>
                        </div>
                        <div className="flex items-center justify-between text-xs font-medium p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
                          <div>
                            <p className="font-bold text-white">Maid Advance payment</p>
                            <p className="text-[9px] text-slate-500">Maid • 20 Jun 2026</p>
                          </div>
                          <span className="font-bold text-rose-400">৳1,500</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Notice Board' && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">Notice Board Alerts</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-l-4 border-amber-500 bg-amber-500/10 p-4 rounded-r-2xl space-y-2">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                        <Megaphone className="w-4.5 h-4.5" />
                        <span>Next Month Advance Call</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">
                        All boarders are requested to clear Rent, Wifi, and Maid bills on or before 2nd of July to avoid disruption of essential mess services.
                      </p>
                      <p className="text-[10px] text-slate-500 font-semibold">Published: 2 hours ago by Manager</p>
                    </div>

                    <div className="border-l-4 border-indigo-500 bg-indigo-500/10 p-4 rounded-r-2xl space-y-2">
                      <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                        <Info className="w-4.5 h-4.5" />
                        <span>Internet Plan Upgrade Done</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">
                        Internet connection has been successfully upgraded to a high-speed fiber plan. The updated Wifi fee (৳150) is configured starting this billing cycle.
                      </p>
                      <p className="text-[10px] text-slate-500 font-semibold">Published: 3 days ago by Manager</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Reports' && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">Analytical Financial Reports</h3>
                  <div className="p-8 text-center text-slate-400 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-2 bg-slate-950/40">
                    <TrendingUp className="w-8 h-8 text-indigo-400 animate-pulse" />
                    <p className="font-bold text-sm text-white">Financial Insights Ready</p>
                    <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                      Detailed charts regarding monthly collection trends and meal cost allocations are computed. Click <span className="text-indigo-400 hover:text-indigo-300 underline font-semibold cursor-pointer" onClick={() => {
                        generateMonthlyBillPdf({
                          members,
                          selectedMonth,
                          messName
                        });
                        showNotification('Successfully downloaded all members billing PDF ledger!');
                      }}>Download PDF Report</span> to download full report sheets.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'Settings' && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-lg text-white font-semibold">Mess Custom Configuration Settings</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-medium">
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-slate-400 block mb-1.5">Mess Boarding Name</label>
                        <input
                          type="text"
                          value={formMessName}
                          onChange={(e) => setFormMessName(e.target.value)}
                          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-semibold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 block mb-1.5">Default Payment Method</label>
                        <input
                          type="text"
                          value={formPaymentMethod}
                          onChange={(e) => setFormPaymentMethod(e.target.value)}
                          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-semibold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-slate-400 block mb-1.5">Primary Manager Email</label>
                        <input
                          type="email"
                          value={formManagerEmail}
                          onChange={(e) => setFormManagerEmail(e.target.value)}
                          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-semibold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 block mb-1.5">Standard Currency Icon</label>
                        <input
                          type="text"
                          value={formCurrencyIcon}
                          onChange={(e) => setFormCurrencyIcon(e.target.value)}
                          className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-semibold focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border border-slate-800 rounded-2xl p-4.5 bg-slate-950/40 space-y-3.5 max-w-md font-medium">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                      <Sun className="w-4 h-4 text-indigo-400" />
                      <span>Appearance Preference</span>
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Choose between a dark workspace or a high-contrast clean light interface. This updates all screens and table displays.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (theme !== 'dark') toggleTheme();
                        }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        Dark Workspace
                      </button>
                      <button
                        onClick={() => {
                          if (theme !== 'light') toggleTheme();
                        }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          theme === 'light'
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        Light Workspace
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveSettings}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-colors"
                  >
                    Save Settings
                  </button>
                </div>
              )}

            </div>
          )}

          {/* Core Footer Line matching design */}
          <footer className="pt-8 text-center text-xs text-slate-400 font-medium">
            Generated on 25 July 2026 • Powered by Mess Meal Manager Engine
          </footer>

        </div>
      </main>

      {/* Sticky Bottom Navigation Bar (Mobile-Only) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800/80 px-2 py-2 flex items-center justify-around shadow-2xl safe-bottom pb-safe">
        <button
          onClick={() => {
            setActiveTab('Dashboard');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === 'Dashboard'
              ? 'text-indigo-400 font-bold scale-105'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          <span className="text-[9px] tracking-wider font-semibold">Dashboard</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('Monthly Bill');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === 'Monthly Bill'
              ? 'text-indigo-400 font-bold scale-105'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileText className="w-5 h-5 shrink-0" />
          <span className="text-[9px] tracking-wider font-semibold">Bills</span>
        </button>

        <button
          onClick={() => {
            setIsAddingMember(true);
          }}
          className="flex flex-col items-center justify-center -mt-6 bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white w-12 h-12 rounded-full shadow-lg shadow-indigo-600/30 border-2 border-slate-950 transition-transform active:scale-90 hover:scale-110 cursor-pointer"
          title="Add New Member"
        >
          <Plus className="w-6 h-6 shrink-0" />
        </button>

        <button
          onClick={() => {
            setActiveTab('Notice Board');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === 'Notice Board'
              ? 'text-indigo-400 font-bold scale-105'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Megaphone className="w-5 h-5 shrink-0" />
          <span className="text-[9px] tracking-wider font-semibold">Notices</span>
        </button>

        <button
          onClick={() => {
            setMobileSidebarOpen(true);
          }}
          className="flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all duration-200 text-slate-400 hover:text-white cursor-pointer"
          title="Open Menu Drawer"
        >
          <Menu className="w-5 h-5 shrink-0" />
          <span className="text-[9px] tracking-wider font-semibold">More</span>
        </button>
      </nav>

      {/* Floating Modals System */}
      <MemberModals
        editMember={editMember}
        viewMember={viewMember}
        isAddingMember={isAddingMember}
        onClose={() => {
          setEditMember(null);
          setViewMember(null);
          setIsAddingMember(false);
        }}
        onSaveEdit={handleSaveEdit}
        onSaveAdd={handleSaveAdd}
        messName={messName}
        showNotification={showNotification}
        selectedMonth={selectedMonth}
      />

      <BulkEditModal
        isOpen={isBulkEditing}
        onClose={() => setIsBulkEditing(false)}
        members={members}
        onSave={handleSaveBulkEdit}
      />

    </div>
  );
}
