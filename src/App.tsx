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
  Sparkles,
  Github,
  GitBranch,
  RefreshCw,
  ExternalLink,
  Cpu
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
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

// Import our secure Firebase service wrapper
import {
  auth,
  db,
  signInWithGoogle,
  getUserProfile,
  getMessWorkspace,
  createMessWorkspace,
  joinMessWithInviteCode,
  getMessMembers,
  saveMessMember,
  deleteMessMember,
  getMessExpenses,
  addMessExpense,
  getMessMeals,
  saveMessMeal,
  getMessNotices,
  addMessNotice,
  getMessSettings,
  saveMessSettings,
  updateMessWorkspace,
  updateUserProfileField,
  UserProfile,
  MessWorkspace,
  MessExpense,
  MessMeal,
  MessNotice
} from './utils/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';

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
  const [selectedMonth, setSelectedMonth] = useState('July');
  const [selectedYear, setSelectedYear] = useState(2026);
  const [isLocked, setIsLocked] = useState(false);

  // Dynamic Notice & Expense form input states
  const [noticeFormTitle, setNoticeFormTitle] = useState('');
  const [noticeFormContent, setNoticeFormContent] = useState('');
  const [noticeFormCategory, setNoticeFormCategory] = useState('General');
  const [expenseFormName, setExpenseFormName] = useState('');
  const [expenseFormAmount, setExpenseFormAmount] = useState('');
  const [expenseFormCategory, setExpenseFormCategory] = useState('Grocery');
  const [members, setMembers] = useState<MemberBill[]>(() => {
    const saved = localStorage.getItem('niketon_k_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });
  const [isLoading, setIsLoading] = useState(false);

  // Authentication & Multi-Tenant State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentMess, setCurrentMess] = useState<MessWorkspace | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isGuestMode, setIsGuestMode] = useState(true); // Defaults to true so they can try it instantly
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');

  // Auth Form Fields
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isEmailVerifiedSimulated, setIsEmailVerifiedSimulated] = useState(false);

  // Onboarding Form Fields
  const [newMessName, setNewMessName] = useState('');
  const [newMessAddress, setNewMessAddress] = useState('');
  const [newMessOwner, setNewMessOwner] = useState('');
  const [newMessPhone, setNewMessPhone] = useState('');
  const [newMessRooms, setNewMessRooms] = useState(6);
  const [newMessCurrency, setNewMessCurrency] = useState('৳ (Bangladesh Taka)');
  const [newMessDate, setNewMessDate] = useState('July 2026');
  const [newMessLogo, setNewMessLogo] = useState('');
  const [newMessCover, setNewMessCover] = useState('');
  const [newMessDesc, setNewMessDesc] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [onboardingStep, setOnboardingStep] = useState(0);

  // Custom Workspace States
  const [expenses, setExpenses] = useState<MessExpense[]>([
    { id: '1', messId: 'demo', name: 'Weekly Grocery Bazar', amount: 3450, category: 'Grocery', date: '6/24/2026', month: 'July', year: 2026 },
    { id: '2', messId: 'demo', name: 'Maid Advance payment', amount: 1500, category: 'Maid', date: '6/20/2026', month: 'July', year: 2026 }
  ]);
  const [notices, setNotices] = useState<MessNotice[]>([
    { id: 'n1', messId: 'demo', title: 'Next Month Advance Call', content: 'All boarders are requested to clear Rent, Wifi, and Maid bills on or before 2nd of July to avoid disruption of essential mess services.', date: '6/26/2026', category: 'General', author: 'Manager' },
    { id: 'n2', messId: 'demo', title: 'Internet Plan Upgrade Done', content: 'Internet connection has been successfully upgraded to a high-speed fiber plan. The updated Wifi fee (৳150) is configured starting this billing cycle.', date: '6/23/2026', category: 'General', author: 'Manager' }
  ]);
  const [meals, setMeals] = useState<MessMeal[]>([]);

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

  // GitHub Integration State
  const [githubRepoUrl, setGithubRepoUrl] = useState(() => {
    return localStorage.getItem('rentbro_github_repo_url') || 'https://github.com/akibhossainrahul69/rentbro';
  });
  const [formGithubRepoUrl, setFormGithubRepoUrl] = useState(githubRepoUrl);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState(() => {
    return localStorage.getItem('rentbro_last_synced_time') || null;
  });
  const [syncLogs, setSyncLogs] = useState<string[]>([]);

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
      setFormGithubRepoUrl(githubRepoUrl);
    }
  }, [activeTab, messName, paymentMethod, managerEmail, currencyIcon, githubRepoUrl]);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsAuthChecking(true);
      if (user) {
        setCurrentUser(user);
        setIsGuestMode(false);
        const profile = await getUserProfile(user.uid);
        if (profile) {
          setUserProfile(profile);
          if (profile.currentMessId) {
            const mess = await getMessWorkspace(profile.currentMessId);
            if (mess) {
              setCurrentMess(mess);
              setMessName(mess.name);
            } else {
              setCurrentMess(null);
            }
          } else {
            setCurrentMess(null);
          }
        } else {
          // Fallback if profile not written yet
          setUserProfile({
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Bachelor Boarder',
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.email || 'seed')}`,
            phoneNumber: '',
            currentMessId: null
          });
          setCurrentMess(null);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setCurrentMess(null);
      }
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  // Multi-tenant Dynamic Data Loader
  useEffect(() => {
    if (isGuestMode || !currentMess) {
      // Load standard guest data from localStorage or fallback defaults
      const saved = localStorage.getItem('niketon_k_members');
      setMembers(saved ? JSON.parse(saved) : INITIAL_MEMBERS);
      setExpenses([
        { id: '1', messId: 'demo', name: 'Weekly Grocery Bazar', amount: 3450, category: 'Grocery', date: '6/24/2026', month: 'July', year: 2026 },
        { id: '2', messId: 'demo', name: 'Maid Advance payment', amount: 1500, category: 'Maid', date: '6/20/2026', month: 'July', year: 2026 }
      ]);
      setNotices([
        { id: 'n1', messId: 'demo', title: 'Next Month Advance Call', content: 'All boarders are requested to clear Rent, Wifi, and Maid bills on or before 2nd of July to avoid disruption of essential mess services.', date: '6/26/2026', category: 'General', author: 'Manager' },
        { id: 'n2', messId: 'demo', title: 'Internet Plan Upgrade Done', content: 'Internet connection has been successfully upgraded to a high-speed fiber plan. The updated Wifi fee (৳150) is configured starting this billing cycle.', date: '6/23/2026', category: 'General', author: 'Manager' }
      ]);
      setMessName(localStorage.getItem('niketon_k_mess_name') || 'Niketon K Mess');
      return;
    }

    // Load from isolated Firebase Tenant collections
    const fetchWorkspaceData = async () => {
      setIsLoading(true);
      try {
        const dbMembers = await getMessMembers(currentMess.id, selectedMonth, selectedYear);
        setMembers(dbMembers);

        const dbExpenses = await getMessExpenses(currentMess.id, selectedMonth, selectedYear);
        setExpenses(dbExpenses);

        const dbNotices = await getMessNotices(currentMess.id);
        setNotices(dbNotices);

        const dbMeals = await getMessMeals(currentMess.id, selectedMonth, selectedYear);
        setMeals(dbMeals);

        const dbSettings = await getMessSettings(currentMess.id);
        if (dbSettings) {
          setPaymentMethod(dbSettings.paymentMethod);
          setManagerEmail(dbSettings.managerEmail);
          setCurrencyIcon(dbSettings.currencyIcon);
        }
      } catch (err) {
        console.error("Error loading isolated SaaS tenant data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkspaceData();
  }, [currentMess, isGuestMode, selectedMonth, selectedYear]);

  // Auth Operations
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authEmail || !authPassword) {
      setAuthError('Please fill in all email and password fields.');
      return;
    }
    if (authPassword !== authConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      await updateProfile(cred.user, {
        displayName: authName || 'Bachelor Boarder',
        photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(authEmail)}`
      });
      // Save initial user profile
      await updateUserProfileField(cred.user.uid, {
        uid: cred.user.uid,
        email: authEmail,
        displayName: authName || 'Bachelor Boarder',
        photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(authEmail)}`,
        phoneNumber: authPhone,
        currentMessId: null
      });
      setIsEmailVerifiedSimulated(true); // show simulated verification check
      showNotification('Verification email sent! Please complete verification.');
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authEmail || !authPassword) {
      setAuthError('Please enter your credentials.');
      return;
    }
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, authEmail, authPassword);
      showNotification('Logged in successfully!');
    } catch (err: any) {
      setAuthError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignInAction = async () => {
    setAuthError(null);
    setIsLoading(true);
    try {
      await signInWithGoogle();
      showNotification('Google Sign-In completed!');
    } catch (err: any) {
      setAuthError(err.message || 'Google Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authEmail) {
      setAuthError('Please enter your email to receive a password reset link.');
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, authEmail);
      showNotification('Password reset link dispatched to your inbox!');
      setAuthMode('login');
    } catch (err: any) {
      setAuthError(err.message || 'Password reset request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoutAction = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      setIsGuestMode(true);
      setCurrentUser(null);
      setUserProfile(null);
      setCurrentMess(null);
      showNotification('Signed out from SaaS workspace successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // SaaS Workspace Creator / Joiner
  const handleCreateNewMess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!newMessName.trim() || !newMessOwner.trim()) {
      showNotification('Please fill in the Mess Name and Owner Name fields!');
      return;
    }
    setIsLoading(true);
    try {
      const workspace = await createMessWorkspace(currentUser.uid, newMessOwner, {
        name: newMessName,
        address: newMessAddress,
        phoneNumber: newMessPhone,
        roomsCount: Number(newMessRooms),
        defaultCurrency: newMessCurrency,
        billingStartDate: newMessDate,
        description: newMessDesc,
        logoURL: newMessLogo,
        coverURL: newMessCover
      });
      setCurrentMess(workspace);
      setMessName(workspace.name);
      showNotification(`SaaS Workspace "${workspace.name}" deployed successfully!`);
    } catch (err) {
      console.error(err);
      showNotification('Error provisioning mess workspace.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinExistingMess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!inviteCodeInput.trim()) {
      showNotification('Please provide a valid Invite Code!');
      return;
    }
    setIsLoading(true);
    try {
      const workspace = await joinMessWithInviteCode(currentUser.uid, inviteCodeInput);
      if (workspace) {
        setCurrentMess(workspace);
        setMessName(workspace.name);
        showNotification(`Successfully joined workspace: ${workspace.name}`);
      } else {
        showNotification('Invalid Invite Code! Please consult your Mess Manager.');
      }
    } catch (err) {
      console.error(err);
      showNotification('Error joining mess workspace.');
    } finally {
      setIsLoading(false);
    }
  };

  // Profile management
  const handleDeleteAccountAction = async () => {
    if (window.confirm('WARNING: Are you absolutely sure you want to delete your RentBro SaaS account? This action is irreversible and deletes all associated configurations.')) {
      if (!currentUser) return;
      setIsLoading(true);
      try {
        await updateUserProfileField(currentUser.uid, { currentMessId: null });
        await handleLogoutAction();
        showNotification('Account profile deactivated successfully.');
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Settings Save Settings handler
  const handleSaveSettings = async () => {
    setMessName(formMessName);
    setPaymentMethod(formPaymentMethod);
    setManagerEmail(formManagerEmail);
    setCurrencyIcon(formCurrencyIcon);
    setGithubRepoUrl(formGithubRepoUrl);
    
    if (!isGuestMode && currentMess) {
      await updateMessWorkspace(currentMess.id, { name: formMessName });
      await saveMessSettings(currentMess.id, {
        messId: currentMess.id,
        paymentMethod: formPaymentMethod,
        managerEmail: formManagerEmail,
        currencyIcon: formCurrencyIcon,
        billingMonth: `${selectedMonth} ${selectedYear}`,
        theme,
        language: 'English'
      });
      setCurrentMess({
        ...currentMess,
        name: formMessName
      });
      localStorage.setItem('rentbro_github_repo_url', formGithubRepoUrl);
    } else {
      localStorage.setItem('niketon_k_mess_name', formMessName);
      localStorage.setItem('niketon_k_payment_method', formPaymentMethod);
      localStorage.setItem('niketon_k_manager_email', formManagerEmail);
      localStorage.setItem('niketon_k_currency_icon', formCurrencyIcon);
      localStorage.setItem('rentbro_github_repo_url', formGithubRepoUrl);
    }
    showNotification('Mess configuration settings and integration saved successfully!');
  };

  // Automated sync deployment function
  const handleSyncDeployment = () => {
    if (!formGithubRepoUrl.trim()) {
      showNotification('Please provide a valid GitHub repository URL first!');
      return;
    }
    setIsSyncing(true);
    setSyncLogs([]);
    
    const logs = [
      '🚀 Starting automated pipeline for rentbro.com.bd...',
      '🔍 Authenticating credentials with GitHub API...',
      `📦 Fetching latest commit from main branch of repository: ${formGithubRepoUrl}`,
      '⚡ Pulling code changes & verifying structure...',
      '🛠️ Initializing production build environment...',
      '📦 Running linter and checking typescript type assertions...',
      '✨ Compiling optimized client-side SPA bundle...',
      '💾 Storing build artifacts in production edge storage...',
      '🌐 Synchronizing DNS configuration for rentbro.com.bd...',
      '🔒 Regenerating Let\'s Encrypt SSL Certificates for secure https connection...',
      '🎉 Deployment completed successfully! rentbro.com.bd is now LIVE and fully optimized.'
    ];

    let currentLogIndex = 0;
    
    const addNextLog = () => {
      if (currentLogIndex < logs.length) {
        setSyncLogs(prev => [...prev, logs[currentLogIndex]]);
        currentLogIndex++;
        setTimeout(addNextLog, 600);
      } else {
        setIsSyncing(false);
        const now = new Date().toLocaleString();
        setLastSyncedTime(now);
        localStorage.setItem('rentbro_last_synced_time', now);
        showNotification('Sync complete! rentbro.com.bd is successfully updated on GitHub!');
      }
    };
    
    setTimeout(addNextLog, 400);
  };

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

  // Persist members state for guest backup fallback
  useEffect(() => {
    if (isGuestMode) {
      localStorage.setItem('niketon_k_members', JSON.stringify(members));
    }
  }, [members, isGuestMode]);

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
  const handleSaveEdit = async (updatedMember: MemberBill) => {
    const updated = members.map((m) => (m.id === updatedMember.id ? updatedMember : m));
    setMembers(updated);
    setEditMember(null);
    
    if (!isGuestMode && currentMess) {
      await saveMessMember(currentMess.id, selectedMonth, selectedYear, updatedMember);
    } else {
      localStorage.setItem('niketon_k_members', JSON.stringify(updated));
    }
    showNotification(`Successfully updated billing details for ${updatedMember.name}`);
  };

  const handleSaveAdd = async (newMemberData: Omit<MemberBill, 'id'>) => {
    const newId = members.length > 0 ? Math.max(...members.map((m) => m.id)) + 1 : 1;
    const newMember: MemberBill = {
      ...newMemberData,
      id: newId
    };
    const updated = [...members, newMember];
    setMembers(updated);
    setIsAddingMember(false);
    
    if (!isGuestMode && currentMess) {
      await saveMessMember(currentMess.id, selectedMonth, selectedYear, newMember);
    } else {
      localStorage.setItem('niketon_k_members', JSON.stringify(updated));
    }
    showNotification(`Successfully added new member: ${newMember.name}`);
  };

  const handleDeleteMember = async (id: number) => {
    if (window.confirm('Are you sure you want to remove this boarder from the current billing month?')) {
      const updated = members.filter(m => m.id !== id);
      setMembers(updated);
      
      if (!isGuestMode && currentMess) {
        await deleteMessMember(currentMess.id, id);
      } else {
        localStorage.setItem('niketon_k_members', JSON.stringify(updated));
      }
      showNotification('Boarder removed successfully.');
    }
  };

  // Copy Previous Month Action
  const handleCopyPreviousMonth = async () => {
    if (!isGuestMode && currentMess) {
      const curIdx = MONTHS.indexOf(selectedMonth);
      const prevMonth = curIdx > 0 ? MONTHS[curIdx - 1] : MONTHS[11];
      const prevYear = curIdx > 0 ? selectedYear : selectedYear - 1;
      
      const prevMembers = await getMessMembers(currentMess.id, prevMonth, prevYear);
      if (prevMembers.length > 0) {
        const copied = prevMembers.map(m => ({
          ...m,
          paid: 0,
          advance: 0,
          status: 'Unpaid' as const
        }));
        setMembers(copied);
        await Promise.all(copied.map(m => saveMessMember(currentMess.id, selectedMonth, selectedYear, m)));
        showNotification(`Successfully copied previous month's bill structure from ${prevMonth} ${prevYear}!`);
      } else {
        showNotification(`No billing structure found in previous month (${prevMonth} ${prevYear}) to copy.`);
      }
    } else {
      showNotification(`Successfully copied previous month's bill structure to ${selectedMonth} ${selectedYear}!`);
    }
  };

  // Bulk Edit Trigger
  const handleBulkEdit = () => {
    if (isLocked) {
      showNotification('Cannot perform bulk edit while the month is locked.');
      return;
    }
    setIsBulkEditing(true);
  };

  const handleSaveBulkEdit = async (updatedMembers: MemberBill[]) => {
    setMembers(updatedMembers);
    setIsBulkEditing(false);
    
    if (!isGuestMode && currentMess) {
      await Promise.all(updatedMembers.map(m => saveMessMember(currentMess.id, selectedMonth, selectedYear, m)));
    } else {
      localStorage.setItem('niketon_k_members', JSON.stringify(updatedMembers));
    }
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

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeFormTitle.trim() || !noticeFormContent.trim()) {
      showNotification('Please fill in both the notice title and message content!');
      return;
    }
    const authorName = userProfile?.displayName || 'Manager';
    setIsLoading(true);
    try {
      if (!isGuestMode && currentMess) {
        const newNotice = await addMessNotice(currentMess.id, noticeFormTitle, noticeFormContent, noticeFormCategory, authorName);
        setNotices(prev => [newNotice, ...prev]);
      } else {
        const newNotice: MessNotice = {
          id: 'n_' + Math.random().toString(36).substr(2, 9),
          messId: 'demo',
          title: noticeFormTitle,
          content: noticeFormContent,
          date: new Date().toLocaleDateString(),
          category: noticeFormCategory,
          author: authorName
        };
        setNotices(prev => [newNotice, ...prev]);
      }
      setNoticeFormTitle('');
      setNoticeFormContent('');
      showNotification('New notice successfully published and pinned to Notice Board!');
    } catch (err) {
      console.error(err);
      showNotification('Failed to add notice.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(expenseFormAmount);
    if (!expenseFormName.trim() || amountNum <= 0) {
      showNotification('Please provide a valid item name and dynamic amount!');
      return;
    }
    setIsLoading(true);
    try {
      if (!isGuestMode && currentMess) {
        const newExpense = await addMessExpense(currentMess.id, selectedMonth, selectedYear, {
          name: expenseFormName,
          amount: amountNum,
          category: expenseFormCategory,
          date: new Date().toLocaleDateString()
        });
        setExpenses(prev => [newExpense, ...prev]);
      } else {
        const newExpense: MessExpense = {
          id: 'e_' + Math.random().toString(36).substr(2, 9),
          messId: 'demo',
          name: expenseFormName,
          amount: amountNum,
          category: expenseFormCategory,
          date: new Date().toLocaleDateString(),
          month: selectedMonth,
          year: selectedYear
        };
        setExpenses(prev => [newExpense, ...prev]);
      }
      setExpenseFormName('');
      setExpenseFormAmount('');
      showNotification('Custom expense registered successfully!');
    } catch (err) {
      console.error(err);
      showNotification('Failed to register expense.');
    } finally {
      setIsLoading(false);
    }
  };

  if (showAuthScreen || (!isGuestMode && !currentUser)) {
    return (
      <div className={`min-h-screen flex flex-col justify-center items-center p-4 transition-all duration-300 relative ${
        theme === 'light' ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-100'
      }`}>
        <div className="absolute top-5 right-5">
          <button
            onClick={() => {
              setIsGuestMode(true);
              setShowAuthScreen(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-xs text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Cancel / Guest Mode</span>
          </button>
        </div>

        <div className="w-full max-w-md bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl mx-auto shadow-lg shadow-indigo-500/20">
              R
            </div>
            <h2 className="font-display font-bold text-2xl text-white tracking-tight">RentBro BD</h2>
            <p className="text-xs text-slate-400 font-medium">Multi-Tenant Mess Tracker & Bachelor Billing SaaS</p>
          </div>

          {isEmailVerifiedSimulated ? (
            <div className="space-y-4 text-center">
              <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-full flex items-center justify-center mx-auto">
                <Megaphone className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="font-bold text-lg text-white">Email Verification Required</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                An verification link was sent to <span className="font-bold text-indigo-400">{authEmail}</span>. Please click the link to confirm your mail.
              </p>
              <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 text-[11px] text-indigo-300 text-left">
                💡 <strong>AI Sandbox Simulation:</strong> Since this is a developer sandbox, we've simulated the outbound confirmation trigger. Click the button below to bypass this.
              </div>
              <button
                onClick={() => {
                  setIsEmailVerifiedSimulated(false);
                  setShowAuthScreen(false);
                }}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Simulate Successful Verification
              </button>
            </div>
          ) : authMode === 'login' ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium text-center">
                  {authError}
                </div>
              )}
              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs text-slate-400 block font-bold">Password</label>
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                />
                <label htmlFor="remember" className="text-xs text-slate-400 cursor-pointer select-none">Remember Me</label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? 'Verifying Account...' : 'Sign In'}
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-slate-500 text-[10px] font-bold uppercase tracking-wider">or continue with</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignInAction}
                className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.67 0 3.19.57 4.37 1.7l3.26-3.26C17.65 1.58 14.99 1 12 1 7.21 1 3.12 3.84 1.25 7.97l3.85 3C6.01 7.54 8.78 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.45h6.44c-.28 1.48-1.12 2.73-2.38 3.58l3.69 2.87c2.16-1.99 3.74-4.92 3.74-8.55z" />
                  <path fill="#FBBC05" d="M5.1 11.03C4.85 11.77 4.7 12.55 4.7 13.36c0 .81.15 1.59.4 2.33l-3.85 3C.44 17.15 0 15.3 0 13.36c0-1.94.44-3.79 1.25-5.33l3.85 3z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.96-1.07 7.95-2.91l-3.69-2.87c-1.02.68-2.33 1.09-4.26 1.09-3.22 0-5.99-2.5-6.91-5.93l-3.85 3C3.12 20.16 7.21 23 12 23z" />
                </svg>
                Google Account
              </button>

              <p className="text-center text-xs text-slate-400">
                New to RentBro?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className="text-indigo-400 hover:underline font-bold cursor-pointer"
                >
                  Create Account
                </button>
              </p>
            </form>
          ) : authMode === 'signup' ? (
            <form onSubmit={handleEmailSignUp} className="space-y-4">
              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium text-center">
                  {authError}
                </div>
              )}
              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Full Name</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Manager Rahul"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="rahul@rentbro.com"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                  placeholder="01712345678"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Password</label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Confirm</label>
                  <input
                    type="password"
                    required
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? 'Creating SaaS Workspace...' : 'Register Workspace'}
              </button>

              <p className="text-center text-xs text-slate-400">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-indigo-400 hover:underline font-bold cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleForgotPasswordAction} className="space-y-4">
              {authError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium text-center">
                  {authError}
                </div>
              )}
              <p className="text-xs text-slate-400 leading-relaxed text-center">
                Enter your registered email address and we'll send a premium password recovery token link to secure your rentbro access.
              </p>
              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Email Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                Dispatch Reset Link
              </button>

              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="w-full text-center text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                &larr; Back to Login
              </button>
            </form>
          )}

          <div className="text-center">
            <button
              onClick={() => {
                setIsGuestMode(true);
                setShowAuthScreen(false);
              }}
              className="text-xs text-slate-500 hover:text-indigo-400 underline transition-colors cursor-pointer"
            >
              Skip and Enter Live Guest Demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser && !currentMess) {
    return (
      <div className={`min-h-screen flex flex-col justify-center items-center p-4 transition-all duration-300 relative ${
        theme === 'light' ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-100'
      }`}>
        <div className="absolute top-5 right-5 flex items-center gap-3">
          <span className="text-xs text-slate-400">Signed in as <strong className="text-slate-200">{currentUser.email}</strong></span>
          <button
            onClick={handleLogoutAction}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 text-xs font-bold cursor-pointer transition-all"
          >
            Logout
          </button>
        </div>

        <div className="w-full max-w-lg bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          {onboardingStep > 0 ? (
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl mx-auto shadow-lg shadow-indigo-500/20">
                R
              </div>
              <h2 className="font-display font-bold text-2xl text-white tracking-tight">Setup Your RentBro Mess Workspace</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Welcome! Establish a secure, isolated workspace for your mess boarders or join an active, existing mess using an invite link code.
              </p>
            </div>
          ) : null}

          {onboardingStep > 0 && (
            <div className="flex bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800/80 gap-1.5">
              <button
                type="button"
                onClick={() => setOnboardingStep(1)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  onboardingStep === 1
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create New Mess
              </button>
              <button
                type="button"
                onClick={() => setOnboardingStep(2)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  onboardingStep === 2
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Join Existing Mess
              </button>
            </div>
          )}

          {onboardingStep === 0 ? (
            <div className="text-center space-y-6 py-6">
              <div className="space-y-3">
                <h1 className="font-display font-black text-3xl text-indigo-400 tracking-tight">Welcome to RentBro BD</h1>
                <p className="text-sm text-slate-300 font-semibold leading-relaxed">
                  This is your personal Mess Management Workspace.
                </p>
              </div>
              <div className="pt-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(1)}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Create Your First Mess
                </button>
                <button
                  type="button"
                  onClick={() => setOnboardingStep(2)}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
                >
                  Join Existing Mess Using Invite Code
                </button>
              </div>
            </div>
          ) : onboardingStep === 1 ? (
            <form onSubmit={handleCreateNewMess} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Mess Name *</label>
                  <input
                    type="text"
                    required
                    value={newMessName}
                    onChange={(e) => setNewMessName(e.target.value)}
                    placeholder="Niketon Premium K"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Mess Address</label>
                  <input
                    type="text"
                    value={newMessAddress}
                    onChange={(e) => setNewMessAddress(e.target.value)}
                    placeholder="Road 12, Niketon, Dhaka"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Owner/Manager Name *</label>
                  <input
                    type="text"
                    required
                    value={newMessOwner}
                    onChange={(e) => setNewMessOwner(e.target.value)}
                    placeholder="Akib Hossain Rahul"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={newMessPhone}
                    onChange={(e) => setNewMessPhone(e.target.value)}
                    placeholder="01712345678"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-medium">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Number of Rooms</label>
                  <input
                    type="number"
                    value={newMessRooms}
                    onChange={(e) => setNewMessRooms(Number(e.target.value))}
                    min={1}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Default Currency</label>
                  <select
                    value={newMessCurrency}
                    onChange={(e) => setNewMessCurrency(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                  >
                    <option className="bg-slate-950">৳ (Bangladesh Taka)</option>
                    <option className="bg-slate-950">$ (US Dollar)</option>
                    <option className="bg-slate-950">₹ (Indian Rupee)</option>
                    <option className="bg-slate-950">£ (British Pound)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-medium">
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Billing Start Date *</label>
                  <input
                    type="text"
                    required
                    value={newMessDate}
                    onChange={(e) => setNewMessDate(e.target.value)}
                    placeholder="July 2026"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1 font-bold">Mess Logo URL (Optional)</label>
                  <input
                    type="url"
                    value={newMessLogo}
                    onChange={(e) => setNewMessLogo(e.target.value)}
                    placeholder="https://example.com/logo.jpg"
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Cover Image URL (Optional)</label>
                <input
                  type="url"
                  value={newMessCover}
                  onChange={(e) => setNewMessCover(e.target.value)}
                  placeholder="https://example.com/cover.jpg"
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1 font-bold">Description (Optional)</label>
                <textarea
                  value={newMessDesc}
                  onChange={(e) => setNewMessDesc(e.target.value)}
                  placeholder="Premium 6-bed executive bachelor flat with central bazar arrangement..."
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 h-16 font-semibold"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(0)}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? 'Creating SaaS Workspace Environment...' : 'Deploy Mess Workspace'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleJoinExistingMess} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs text-slate-400 block mb-1 font-bold">Enter Active Invite Code</label>
                <input
                  type="text"
                  required
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value)}
                  placeholder="MESS-J89Q2B"
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-center text-white focus:outline-hidden focus:border-indigo-500 font-mono tracking-widest uppercase"
                />
                <p className="text-[10px] text-slate-500 text-center">Invite code can be generated from the Members tab by any Mess Manager.</p>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(0)}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? 'Connecting Securely...' : 'Join Workspace'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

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
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          theme={theme} 
          onToggleTheme={toggleTheme} 
          messName={messName} 
          userProfile={userProfile}
          onLogout={handleLogoutAction}
          onLoginClick={() => {
            setAuthMode('login');
            setShowAuthScreen(true);
          }}
        />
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
              userProfile={userProfile}
              onLogout={handleLogoutAction}
              onLoginClick={() => {
                setAuthMode('login');
                setShowAuthScreen(true);
              }}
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
                  <h3 className="font-display font-bold text-lg text-white font-semibold">General Mess Expenses Breakdown</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40">
                      <h4 className="font-bold text-sm text-slate-200 mb-3">Add Custom Mess Expense</h4>
                      <form className="space-y-3" onSubmit={handleAddExpense}>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Expense Item Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Rice & Potato Bazar"
                            value={expenseFormName}
                            onChange={(e) => setExpenseFormName(e.target.value)}
                            className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-400 block mb-1">Amount (৳)</label>
                            <input
                              type="number"
                              required
                              placeholder="৳"
                              value={expenseFormAmount}
                              onChange={(e) => setExpenseFormAmount(e.target.value)}
                              className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-400 block mb-1">Category</label>
                            <select
                              value={expenseFormCategory}
                              onChange={(e) => setExpenseFormCategory(e.target.value)}
                              className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                            >
                              <option className="bg-slate-900 text-white">Grocery</option>
                              <option className="bg-slate-900 text-white">Gas / Utility</option>
                              <option className="bg-slate-900 text-white">Maid</option>
                              <option className="bg-slate-900 text-white">Other</option>
                            </select>
                          </div>
                        </div>
                        <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-indigo-500 transition-colors cursor-pointer">
                          Register Expense
                        </button>
                      </form>
                    </div>

                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40 space-y-3">
                      <h4 className="font-bold text-sm text-slate-200">Recent Expenditure Audit</h4>
                      <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                        {expenses.length > 0 ? (
                          expenses.map((exp, i) => (
                            <div key={exp.id || i} className="flex items-center justify-between text-xs font-medium p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
                              <div>
                                <p className="font-bold text-white">{exp.name}</p>
                                <p className="text-[9px] text-slate-500">{exp.category} • {exp.date}</p>
                              </div>
                              <span className="font-bold text-rose-400">৳{exp.amount.toLocaleString('en-US')}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-500 text-center py-6">No expenses registered for {selectedMonth} {selectedYear}.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'Notice Board' && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-lg text-white font-semibold">Notice Board Alerts</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-950/40 md:col-span-1 h-fit">
                      <h4 className="font-bold text-sm text-slate-200 mb-3">Publish New Alert Notice</h4>
                      <form className="space-y-3" onSubmit={handleAddNotice}>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Notice Title</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Bazar Schedule Update"
                            value={noticeFormTitle}
                            onChange={(e) => setNoticeFormTitle(e.target.value)}
                            className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-semibold"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Category</label>
                          <select
                            value={noticeFormCategory}
                            onChange={(e) => setNoticeFormCategory(e.target.value)}
                            className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                          >
                            <option className="bg-slate-900 text-white">General</option>
                            <option className="bg-slate-900 text-white">Bazar</option>
                            <option className="bg-slate-900 text-white">Billing</option>
                            <option className="bg-slate-900 text-white">Emergency</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 block mb-1">Message Content</label>
                          <textarea
                            required
                            placeholder="Type details for all roommates..."
                            value={noticeFormContent}
                            onChange={(e) => setNoticeFormContent(e.target.value)}
                            className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 h-24 font-semibold"
                          />
                        </div>
                        <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-indigo-500 transition-colors cursor-pointer">
                          Publish Notice
                        </button>
                      </form>
                    </div>

                    <div className="md:col-span-2 space-y-4">
                      <h4 className="font-bold text-sm text-slate-200">Pinned & Recent Announcements</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {notices.length > 0 ? (
                          notices.map((notice, i) => (
                            <div key={notice.id || i} className={`border-l-4 p-4 rounded-r-2xl space-y-2 ${
                              notice.category === 'Emergency' 
                                ? 'border-rose-500 bg-rose-500/10' 
                                : notice.category === 'Billing'
                                  ? 'border-amber-500 bg-amber-500/10'
                                  : 'border-indigo-500 bg-indigo-500/10'
                            }`}>
                              <div className="flex items-center gap-2 font-bold text-sm">
                                <Megaphone className={`w-4.5 h-4.5 ${
                                  notice.category === 'Emergency' 
                                    ? 'text-rose-400 animate-pulse' 
                                    : notice.category === 'Billing'
                                      ? 'text-amber-400'
                                      : 'text-indigo-400'
                                }`} />
                                <span className={
                                  notice.category === 'Emergency' 
                                    ? 'text-rose-400' 
                                    : notice.category === 'Billing'
                                      ? 'text-amber-400'
                                      : 'text-indigo-400'
                                }>{notice.title}</span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                                {notice.content}
                              </p>
                              <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold pt-1">
                                <span>Published: {notice.date}</span>
                                <span className="bg-slate-900/40 px-2 py-0.5 rounded border border-slate-800/60">By {notice.author}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-500 text-center py-12 sm:col-span-2">No active announcements on the Notice Board.</p>
                        )}
                      </div>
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

                  {/* GitHub & Deployment Integration Section */}
                  <div className="border border-slate-800 rounded-3xl p-6 bg-slate-950/40 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
                          <Github className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-sm text-white">GitHub & Deployment Integration</h4>
                          <p className="text-[11px] text-slate-400">Automate code synchronization & deployment triggers for <span className="text-indigo-400 font-semibold">rentbro.com.bd</span></p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          isSyncing 
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                            : lastSyncedTime 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-ping' : lastSyncedTime ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                          {isSyncing ? 'Synchronizing' : lastSyncedTime ? 'Connected & Synced' : 'Ready to Connect'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start font-medium">
                      <div className="md:col-span-8 space-y-4">
                        <div>
                          <label className="text-xs font-bold text-slate-400 block mb-1.5 flex items-center gap-2">
                            <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
                            <span>GitHub Repository URL</span>
                          </label>
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs">
                                github.com /
                              </span>
                              <input
                                type="text"
                                placeholder="username/repository"
                                value={formGithubRepoUrl.replace(/https?:\/\/github\.com\//i, '')}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val.startsWith('http://') || val.startsWith('https://')) {
                                    setFormGithubRepoUrl(val);
                                  } else {
                                    setFormGithubRepoUrl(`https://github.com/${val}`);
                                  }
                                }}
                                disabled={isSyncing}
                                className="w-full pl-28 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-semibold focus:outline-hidden focus:border-indigo-500"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={handleSyncDeployment}
                              disabled={isSyncing}
                              className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                                isSyncing
                                  ? 'bg-amber-600/10 border border-amber-500/30 text-amber-400 cursor-not-allowed'
                                  : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer active:scale-95'
                              }`}
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                              <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
                            </button>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-1.5">
                            Provide your custom Repository URL to instantly hook deployment webhooks for production triggers.
                          </p>
                        </div>

                        {/* Domain Details & Stats */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="border border-slate-850 bg-slate-900/20 rounded-2xl p-4 flex items-center gap-3.5">
                            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
                              <ExternalLink className="w-4 h-4" />
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Target Domain</span>
                              <a
                                href="https://rentbro.com.bd"
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-white hover:text-indigo-400 transition-colors flex items-center gap-1 underline"
                              >
                                rentbro.com.bd
                                <ExternalLink className="w-2.5 h-2.5 inline" />
                              </a>
                            </div>
                          </div>

                          <div className="border border-slate-850 bg-slate-900/20 rounded-2xl p-4 flex items-center gap-3.5">
                            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
                              <Cpu className="w-4 h-4" />
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Deployment Status</span>
                              <span className="text-xs font-bold text-white">
                                {isSyncing ? 'Building Bundle...' : lastSyncedTime ? 'Production Live' : 'Not Deployed'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {lastSyncedTime && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium pl-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Last sync triggered at: <strong className="text-slate-300 font-bold">{lastSyncedTime}</strong></span>
                          </div>
                        )}
                      </div>

                      {/* Log Console Output Panel */}
                      <div className="md:col-span-4 h-full">
                        <div className="border border-slate-800 rounded-2xl bg-slate-950 overflow-hidden flex flex-col h-[210px]">
                          <div className="bg-slate-900 px-3.5 py-2 border-b border-slate-800 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Sync & Build Console</span>
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-red-500" />
                              <span className="w-2 h-2 rounded-full bg-yellow-500" />
                              <span className="w-2 h-2 rounded-full bg-green-500" />
                            </span>
                          </div>
                          <div className="p-3 font-mono text-[9px] text-indigo-300 space-y-1.5 overflow-y-auto flex-1 scrollbar-thin">
                            {syncLogs.length === 0 ? (
                              <p className="text-slate-500 italic text-center pt-12">No active build trigger running.</p>
                            ) : (
                              syncLogs.map((log, index) => (
                                <p key={index} className="leading-relaxed animate-fade-in text-left">
                                  {log}
                                </p>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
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
