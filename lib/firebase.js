import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase web config is public by design. Access to data is controlled by firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyAFxfLi8HruUqDwCKLcH5QW5uJbYQ-yZdk',
  authDomain: 'rudhvickappearls.firebaseapp.com',
  projectId: 'rudhvickappearls',
  storageBucket: 'rudhvickappearls.firebasestorage.app',
  messagingSenderId: '215439418943',
  appId: '1:215439418943:web:db7d9d5760c21644dbfa8a',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
