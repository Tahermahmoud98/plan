// ============================================================
// Firebase Configuration - Plan App
// ============================================================
const firebaseConfig = {
    apiKey: "AIzaSyAbaydreVErFvzDuYR_zmj5XDM-33RPbc0",
    authDomain: "plan-be9fb.firebaseapp.com",
    projectId: "plan-be9fb",
    storageBucket: "plan-be9fb.firebasestorage.app",
    messagingSenderId: "404823887588",
    appId: "1:404823887588:web:fb2942d4102c0eab6866f1",
    measurementId: "G-9F0HGQ2GF0"
};

// Initialize Firebase App
firebase.initializeApp(firebaseConfig);

// Firebase services
const fbAuth = firebase.auth();
const fbDB  = firebase.firestore();

// Enable offline persistence so the app works without internet
fbDB.enablePersistence({ synchronizeTabs: true })
    .catch(err => {
        if (err.code === 'failed-precondition') {
            console.warn('Firebase persistence: multiple tabs open.');
        } else if (err.code === 'unimplemented') {
            console.warn('Firebase persistence: browser not supported.');
        }
    });
