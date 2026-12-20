import { initializeApp } from 'firebase/app';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export interface CloudFamilyDoc {
  ownerId: string;
  lang?: string;
  mascotGender?: 'boy' | 'girl' | 'nonbinary';
  mascotName?: string;
  stage: number;
  outfit?: string;
  lockEnabled: boolean;
  lockHash?: string;
  lockSalt?: string;
  lockSameAsAccount?: boolean;
  accessibilityJson?: string;
  statsJson?: string;
  customSteps?: string[];
}

export async function loadCloudSettings(userId: string): Promise<CloudFamilyDoc | null> {
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return null;
    return snap.data() as CloudFamilyDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudSettings(userId: string, payload: Omit<CloudFamilyDoc, 'ownerId'>): Promise<void> {
  const path = `users/${userId}`;
  try {
    const ref = doc(db, 'users', userId);
    const existingSnap = await getDoc(ref);
    const cleanSteps = Array.isArray(payload.customSteps)
      ? payload.customSteps.slice(0, 20).map((s) => String(s).slice(0, 140))
      : [];

    const docBody: Record<string, unknown> = {
      ownerId: userId,
      stage: Math.max(0, Math.min(20, Math.floor(payload.stage || 0))),
      lockEnabled: Boolean(payload.lockEnabled),
      updatedAt: serverTimestamp(),
      createdAt: existingSnap.exists() ? existingSnap.data().createdAt : serverTimestamp(),
    };
    if (payload.mascotGender) {
      docBody.mascotGender = payload.mascotGender;
    }

    if (payload.lang) docBody.lang = String(payload.lang).slice(0, 12);
    if (payload.mascotName) docBody.mascotName = String(payload.mascotName).slice(0, 24);
    if (payload.outfit) docBody.outfit = String(payload.outfit).slice(0, 24);
    if (payload.lockHash) docBody.lockHash = String(payload.lockHash).slice(0, 128);
    if (payload.lockSalt) docBody.lockSalt = String(payload.lockSalt).slice(0, 64);
    if (typeof payload.lockSameAsAccount === 'boolean') {
      docBody.lockSameAsAccount = payload.lockSameAsAccount;
    }
    if (payload.accessibilityJson) {
      docBody.accessibilityJson = payload.accessibilityJson.slice(0, 1500);
    }
    if (payload.statsJson) {
      docBody.statsJson = payload.statsJson.slice(0, 2500);
    }
    if (cleanSteps.length > 0) {
      docBody.customSteps = cleanSteps;
    }

    await setDoc(ref, docBody, { merge: existingSnap.exists() });
  } catch (error) {
    handleFirestoreError(error, existingSnapCheckOperation(), path);
  }
}

function existingSnapCheckOperation(): OperationType {
  return OperationType.WRITE;
}

export function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Email or password did not match. Please check and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Please choose a stronger password (at least 6–8 characters).';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many tries. Please wait a moment before trying again.';
  }
  if (code === 'auth/requires-recent-login') {
    return 'For your security, please sign in again before changing your password.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in needs to be enabled in Firebase Console → Authentication → Sign-in method (Google sign-in works right away!).';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed before finishing.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Google sign-in needs this site domain added under Firebase Console → Authentication → Settings → Authorized domains. You can still use the full app without signing in (progress saves on your device).';
  }
  return err instanceof Error ? err.message : 'Unable to complete sign-in right now.';
}

export async function signInWithGooglePopup(): Promise<User> {
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function signInEmail(email: string, password: string): Promise<User> {
  const res = await signInWithEmailAndPassword(auth, email.trim(), password);
  return res.user;
}

export async function signUpEmail(email: string, password: string): Promise<User> {
  const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
  try {
    await sendEmailVerification(res.user);
  } catch {
    // Non-fatal if verification email rate-limited
  }
  return res.user;
}

export async function resetEmailPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerification(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function changeAccountPassword(
  user: User,
  currentPassword: string | null,
  newPassword: string
): Promise<void> {
  const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
  if (hasPasswordProvider && user.email && currentPassword) {
    const cred = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, cred);
  } else if (!hasPasswordProvider) {
    await reauthenticateWithPopup(user, googleProvider);
  }
  await updatePassword(user, newPassword);
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export const APP_ADMIN_EMAIL = 'kioniconrath@gmail.com';

export type FeedbackTopic = 'love' | 'idea' | 'bug' | 'question';

export interface FeedbackEntry {
  id: string;
  ownerId: string;
  authorLabel?: string;
  rating: number;
  topic: FeedbackTopic;
  message: string;
  deviceNote?: string;
  createdAtMs: number;
}

export function isAdminUser(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === APP_ADMIN_EMAIL
  );
}

export async function submitFamilyFeedback(
  user: User,
  input: {
    authorLabel?: string;
    rating: number;
    topic: FeedbackTopic;
    message: string;
    deviceNote?: string;
  }
): Promise<string> {
  const path = 'feedback';
  const message = input.message.trim().slice(0, 600);
  if (message.length < 3) {
    throw new Error('Please write at least a short message (3+ characters).');
  }
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const authorLabel = (input.authorLabel || '').trim().slice(0, 40);
  const deviceNote = (input.deviceNote || '').trim().slice(0, 80);

  const payload: Record<string, unknown> = {
    ownerId: user.uid,
    rating,
    topic: input.topic,
    message,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (authorLabel) payload.authorLabel = authorLabel;
  if (deviceNote) payload.deviceNote = deviceNote;

  try {
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadFamilyFeedback(user: User): Promise<FeedbackEntry[]> {
  const path = 'feedback';
  try {
    const admin = isAdminUser(user);
    const q = admin
      ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
      : query(collection(db, path), where('ownerId', '==', user.uid), limit(25));

    const snap = await getDocs(q);
    const rows: FeedbackEntry[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: d.id,
        ownerId: String(data.ownerId || ''),
        authorLabel: typeof data.authorLabel === 'string' ? data.authorLabel : undefined,
        rating: typeof data.rating === 'number' ? data.rating : 5,
        topic: (['love', 'idea', 'bug', 'question'].includes(String(data.topic))
          ? data.topic
          : 'love') as FeedbackTopic,
        message: String(data.message || ''),
        deviceNote: typeof data.deviceNote === 'string' ? data.deviceNote : undefined,
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
      };
    });
    rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteFamilyFeedback(feedbackId: string): Promise<void> {
  const path = `feedback/${feedbackId}`;
  try {
    await deleteDoc(doc(db, 'feedback', feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

