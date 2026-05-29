import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  sendEmailVerification,
  getIdTokenResult,
} from 'firebase/auth';

// ---------------------------------------------------------------------------
//  Firebase configuration (replace with your own project credentials)
// ---------------------------------------------------------------------------
const firebaseConfig = {
  apiKey:            'YOUR_API_KEY',
  authDomain:        'YOUR_PROJECT_ID.firebaseapp.com',
  projectId:         'YOUR_PROJECT_ID',
  storageBucket:     'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId:             'YOUR_APP_ID',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ---------------------------------------------------------------------------
//  Disposable email blocklist
// ---------------------------------------------------------------------------
const DISPOSABLE_DOMAINS = [
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'mailinator.com',
  'yopmail.com',
  'trashmail.com',
  'getnada.com',
  'maildrop.cc',
  'dispostable.com',
  'fakeinbox.com',
  'mailcatch.com',
  'anonbox.net',
  'nowmymail.com',
  'mailpoof.com',
  'meltmail.com',
  'trashmail.net',
  'burnermail.com',
  'deadaddress.com',
  'emailondeck.com',
  'temp-mail.org',
  'getmailet.com',
  'tempr.email',
  'owlymail.com',
  'mail.tm',
  'disposable.email',
  'incognitomail.com',
  '33mail.com',
  'mailguard.com',
  'spambog.com',
  'mytemp.email',
  'tempail.com',
  'fakeemail.com',
  'throwawaymail.com',
  'discard.email',
  'tempsend.com',
  'emailtemporar.ro',
  'jetable.org',
  '0-mail.com',
  'e4ward.com',
  'email-fake.com',
  'fakemailgenerator.com',
  'getairmail.com',
  'migmail.pl',
  'nowmail.info',
  'pepbot.com',
  'rcpt.at',
  'revolvingdoor.com',
  'sharklasers.com',
  'spammotel.com',
  'tempail.com',
  'tempemail.net',
  'tempinbox.co',
  'tempr.email',
  'tmp.ninja',
  'tmpemails.com',
  'tmpmail.org',
  'tmpmail.ru',
  'wegwerfmail.de',
  'wegwerf-email.de',
  'whopy.com',
  'www.e4ward.com',
  'yomail.info',
  'zmail.pro',
];

export function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  return DISPOSABLE_DOMAINS.includes(domain);
}

// ---------------------------------------------------------------------------
//  Auth helper functions
// ---------------------------------------------------------------------------
export function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function signUp(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export function logOut() {
  return signOut(auth);
}

export function sendVerification(user: User) {
  return sendEmailVerification(user);
}

export function refreshIdToken(user: User) {
  return getIdTokenResult(user, true);
}

export { auth, onAuthStateChanged };
export type { User };