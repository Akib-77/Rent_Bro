import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy,
  limit
} from 'firebase/firestore';
import { MemberBill } from '../types';

// Client-safe Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDSeEzfexRUZ2jNWha4XgeS0nmcVnXA0aA",
  authDomain: "universal-achievment-27k72.firebaseapp.com",
  projectId: "universal-achievment-27k72",
  storageBucket: "universal-achievment-27k72.firebasestorage.app",
  messagingSenderId: "882867077504",
  appId: "1:882867077504:web:c2aff6116cfc4ab6098165"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID
export const db = getFirestore(app, "ai-studio-rentbro-9acd4270-ea2c-429d-b372-2fa24ecb751d");

// Initialize Auth
export const auth = getAuth(app);

// Firestore Error Handling (as specified by the Firebase Integration skill)
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Types
export interface MessWorkspace {
  id: string;
  name: string;
  address: string;
  ownerId: string;
  ownerName: string;
  phoneNumber: string;
  roomsCount: number;
  defaultCurrency: string;
  billingStartDate: string;
  inviteCode: string;
  description?: string;
  logoURL?: string;
  coverURL?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  phoneNumber: string;
  currentMessId: string | null;
}

export interface MessExpense {
  id: string;
  messId: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  month: string;
  year: number;
}

export interface MessMeal {
  id: string;
  messId: string;
  memberId: string;
  memberName: string;
  date: string;
  lunch: number;
  dinner: number;
  month: string;
  year: number;
}

export interface MessNotice {
  id: string;
  messId: string;
  title: string;
  content: string;
  date: string;
  category: string;
  author: string;
}

// Helper to generate a unique readable Invite Code
export function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'MESS-';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// ----------------------------------------------------
// AUTH FUNCTIONS
// ----------------------------------------------------

export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  
  // Sync user profile with Firestore
  await syncUserProfile(user);
  return user;
}

export async function syncUserProfile(user: FirebaseUser) {
  const userDocRef = doc(db, 'users', user.uid);
  try {
    const userSnapshot = await getDoc(userDocRef);
    if (!userSnapshot.exists()) {
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Bachelor Boarder',
        photoURL: user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.email || 'seed')}`,
        phoneNumber: user.phoneNumber || '',
        currentMessId: null
      };
      await setDoc(userDocRef, profile);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userDocRef = doc(db, 'users', uid);
  try {
    const userSnapshot = await getDoc(userDocRef);
    if (userSnapshot.exists()) {
      return userSnapshot.data() as UserProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    return null;
  }
}

export async function updateUserProfileField(uid: string, fields: Partial<UserProfile>) {
  const userDocRef = doc(db, 'users', uid);
  try {
    await setDoc(userDocRef, fields, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// ----------------------------------------------------
// MESS WORKSPACE FUNCTIONS
// ----------------------------------------------------

// Create a new mess
export async function createMessWorkspace(
  ownerId: string,
  ownerName: string,
  data: Omit<MessWorkspace, 'id' | 'ownerId' | 'ownerName' | 'inviteCode'>
): Promise<MessWorkspace> {
  const messId = 'm_' + Math.random().toString(36).substr(2, 9);
  const inviteCode = generateInviteCode();
  
  const newWorkspace: MessWorkspace = {
    ...data,
    id: messId,
    ownerId,
    ownerName,
    inviteCode
  };

  try {
    // 1. Create Mess document
    await setDoc(doc(db, 'messes', messId), newWorkspace);

    // 2. Set current workspace for the user profile
    await updateUserProfileField(ownerId, { currentMessId: messId });

    // 3. Initialize default settings for this workspace
    await setDoc(doc(db, 'settings', messId), {
      messId,
      paymentMethod: 'bKash / Cash / Rocket',
      managerEmail: auth.currentUser?.email || '',
      currencyIcon: data.defaultCurrency || '৳ (Bangladesh Taka)',
      billingMonth: data.billingStartDate || 'July 2026',
      theme: 'dark',
      language: 'English'
    });

    // 4. Prepopulate Owner as the first member in the workspace
    const defaultOwnerAvatar = auth.currentUser?.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(ownerName)}`;
    const ownerMember: MemberBill = {
      id: 1, // first member
      name: ownerName,
      avatar: defaultOwnerAvatar,
      rent: 3000,
      wifi: 150,
      water: 100,
      gas: 200,
      maid: 400,
      groceryTrash: 50,
      other: 0,
      advance: 0,
      paid: 0,
      status: 'Unpaid'
    };
    await setDoc(doc(db, `members`, `${messId}_member_1`), {
      ...ownerMember,
      messId,
      month: 'July',
      year: 2026
    });

    // 5. Prepopulate initial demo notices
    const sampleNoticeId = 'n_' + Math.random().toString(36).substr(2, 9);
    await setDoc(doc(db, 'notices', sampleNoticeId), {
      id: sampleNoticeId,
      messId,
      title: `Welcome to ${data.name}!`,
      content: `All boarders, welcome to our new digital bachelor mess tracker workspace. Use this board for daily notifications.`,
      date: new Date().toLocaleDateString(),
      category: 'General',
      author: ownerName
    });

    return newWorkspace;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `messes/${messId}`);
    throw error;
  }
}

// Join mess using invite code
export async function joinMessWithInviteCode(uid: string, inviteCode: string): Promise<MessWorkspace | null> {
  const messesCol = collection(db, 'messes');
  const q = query(messesCol, where('inviteCode', '==', inviteCode.trim()));
  let snapshot;
  try {
    snapshot = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'messes');
    return null;
  }
  
  if (snapshot.empty) {
    return null;
  }
  
  const messDoc = snapshot.docs[0];
  const messData = messDoc.data() as MessWorkspace;
  
  try {
    // Update user profile currentMessId
    await updateUserProfileField(uid, { currentMessId: messData.id });
    
    // Add user to the members of this mess
    const profile = await getUserProfile(uid);
    const currentMembers = await getMessMembers(messData.id, 'July', 2026);
    const nextId = currentMembers.length > 0 ? Math.max(...currentMembers.map(m => m.id)) + 1 : 1;
    
    const newMember: MemberBill = {
      id: nextId,
      name: profile?.displayName || 'New Member',
      avatar: profile?.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(uid)}`,
      rent: 3000,
      wifi: 150,
      water: 100,
      gas: 200,
      maid: 400,
      groceryTrash: 50,
      other: 0,
      advance: 0,
      paid: 0,
      status: 'Unpaid'
    };
    
    await setDoc(doc(db, 'members', `${messData.id}_member_${nextId}`), {
      ...newMember,
      messId: messData.id,
      month: 'July',
      year: 2026
    });
    
    return messData;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `members/${messData.id}_member`);
    return null;
  }
}

// Fetch all messes owned or joined by user (by default, users can access their current workspace)
export async function getMessWorkspace(messId: string): Promise<MessWorkspace | null> {
  const docRef = doc(db, 'messes', messId);
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as MessWorkspace;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `messes/${messId}`);
    return null;
  }
}

// Update Mess Workspace details
export async function updateMessWorkspace(messId: string, fields: Partial<MessWorkspace>) {
  const docRef = doc(db, 'messes', messId);
  try {
    await updateDoc(docRef, fields);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `messes/${messId}`);
  }
}

// ----------------------------------------------------
// BOARDERS / MEMBERS CRUD
// ----------------------------------------------------

export async function getMessMembers(messId: string, month: string, year: number): Promise<MemberBill[]> {
  const membersCol = collection(db, 'members');
  const q = query(
    membersCol, 
    where('messId', '==', messId),
    where('month', '==', month),
    where('year', '==', year)
  );
  
  try {
    const snap = await getDocs(q);
    const list: MemberBill[] = [];
    
    snap.forEach(docSnap => {
      const data = docSnap.data();
      list.push({
        id: data.id,
        name: data.name,
        avatar: data.avatar,
        rent: data.rent || 0,
        wifi: data.wifi || 0,
        water: data.water || 0,
        gas: data.gas || 0,
        maid: data.maid || 0,
        groceryTrash: data.groceryTrash || 0,
        other: data.other || 0,
        advance: data.advance || 0,
        paid: data.paid || 0,
        status: data.status || 'Unpaid'
      });
    });
    
    // Sort members by numerical id
    return list.sort((a, b) => a.id - b.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'members');
    return [];
  }
}

export async function saveMessMember(messId: string, month: string, year: number, member: MemberBill) {
  const docId = `${messId}_member_${member.id}`;
  try {
    await setDoc(doc(db, 'members', docId), {
      ...member,
      messId,
      month,
      year
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `members/${docId}`);
  }
}

export async function deleteMessMember(messId: string, memberId: number) {
  const docId = `${messId}_member_${memberId}`;
  try {
    await deleteDoc(doc(db, 'members', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `members/${docId}`);
  }
}

// ----------------------------------------------------
// EXPENSES CRUD
// ----------------------------------------------------

export async function getMessExpenses(messId: string, month: string, year: number): Promise<MessExpense[]> {
  const colRef = collection(db, 'expenses');
  const q = query(
    colRef,
    where('messId', '==', messId),
    where('month', '==', month),
    where('year', '==', year)
  );
  try {
    const snap = await getDocs(q);
    const list: MessExpense[] = [];
    snap.forEach(docSnap => {
      list.push(docSnap.data() as MessExpense);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'expenses');
    return [];
  }
}

export async function addMessExpense(messId: string, month: string, year: number, expense: Omit<MessExpense, 'id' | 'messId' | 'month' | 'year'>) {
  const expId = 'e_' + Math.random().toString(36).substr(2, 9);
  const newExp: MessExpense = {
    ...expense,
    id: expId,
    messId,
    month,
    year
  };
  try {
    await setDoc(doc(db, 'expenses', expId), newExp);
    return newExp;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `expenses/${expId}`);
    throw error;
  }
}

// ----------------------------------------------------
// MEALS CRUD
// ----------------------------------------------------

export async function getMessMeals(messId: string, month: string, year: number): Promise<MessMeal[]> {
  const colRef = collection(db, 'meals');
  const q = query(
    colRef,
    where('messId', '==', messId),
    where('month', '==', month),
    where('year', '==', year)
  );
  try {
    const snap = await getDocs(q);
    const list: MessMeal[] = [];
    snap.forEach(docSnap => {
      list.push(docSnap.data() as MessMeal);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'meals');
    return [];
  }
}

export async function saveMessMeal(messId: string, month: string, year: number, meal: Omit<MessMeal, 'id' | 'messId' | 'month' | 'year'>) {
  const mealId = `meal_${messId}_${meal.memberId}_${meal.date.replace(/\//g, '-')}`;
  const newMeal: MessMeal = {
    ...meal,
    id: mealId,
    messId,
    month,
    year
  };
  try {
    await setDoc(doc(db, 'meals', mealId), newMeal);
    return newMeal;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `meals/${mealId}`);
    throw error;
  }
}

// ----------------------------------------------------
// NOTICES CRUD
// ----------------------------------------------------

export async function getMessNotices(messId: string): Promise<MessNotice[]> {
  const colRef = collection(db, 'notices');
  const q = query(colRef, where('messId', '==', messId));
  try {
    const snap = await getDocs(q);
    const list: MessNotice[] = [];
    snap.forEach(docSnap => {
      list.push(docSnap.data() as MessNotice);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notices');
    return [];
  }
}

export async function addMessNotice(messId: string, title: string, content: string, category: string, author: string) {
  const noticeId = 'n_' + Math.random().toString(36).substr(2, 9);
  const notice: MessNotice = {
    id: noticeId,
    messId,
    title,
    content,
    date: new Date().toLocaleDateString(),
    category,
    author
  };
  try {
    await setDoc(doc(db, 'notices', noticeId), notice);
    return notice;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `notices/${noticeId}`);
    throw error;
  }
}

// ----------------------------------------------------
// SETTINGS CRUD
// ----------------------------------------------------

export interface MessSettings {
  messId: string;
  paymentMethod: string;
  managerEmail: string;
  currencyIcon: string;
  billingMonth: string;
  theme: string;
  language: string;
}

export async function getMessSettings(messId: string): Promise<MessSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', messId));
    if (snap.exists()) {
      return snap.data() as MessSettings;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `settings/${messId}`);
    return null;
  }
}

export async function saveMessSettings(messId: string, settings: Partial<MessSettings>) {
  try {
    await setDoc(doc(db, 'settings', messId), settings, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `settings/${messId}`);
  }
}
