import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useAuthStore } from './store/authStore';

import { getDoc, doc } from 'firebase/firestore';
import { db } from './lib/firebase';

onAuthStateChanged(auth, async (user) => {
  if (user) {
    let userData: any = {
      email: user.email!,
      uid: user.uid,
      displayName: user.displayName
    };
    
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        userData = {
          ...userData,
          displayName: data.name || data.displayName || user.displayName,
          college: data.college,
          year: data.year,
          city: data.city
        };
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }

    useAuthStore.getState().setUser(userData);
  } else {
    useAuthStore.getState().setUser(null);
  }
});

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
