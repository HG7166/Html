// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

// 1. IMPORT AUTH TOOLS
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider, // NEW: For Google Login
    signInWithPopup     // NEW: For Google Login popups
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 2. IMPORT DATABASE TOOLS
import { 
    getFirestore,
    initializeFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    deleteDoc, 
    doc,
    getDoc,
    updateDoc,          // NEW: For editing existing records
    setDoc,             // NEW: For creating/overwriting specific records
    query, 
    where, 
    limit, 
    orderBy, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 3. IMPORT STORAGE TOOLS (NEW)
// Needed for uploading car images and profile pictures
import { 
    getStorage, 
    ref, 
    uploadBytesResumable, 
    getDownloadURL 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyARLk_K7-utt5fuVtYZ4-aZQ4vgTRa-2oI",
    authDomain: "autoprime-fba0d.firebaseapp.com",
    projectId: "autoprime-fba0d",
    storageBucket: "autoprime-fba0d.firebasestorage.app",
    messagingSenderId: "688119539349",
    appId: "1:688119539349:web:e851e6bddd17b350dcdd9c",
    measurementId: "G-BQWGSL74L7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// --- THE FIREWALL FIX ---
// Instead of standard getFirestore(app), we use this to force "Long Polling"
// This tricks the school network into thinking it's just normal web traffic.
const db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
});

// Initialize Storage (NEW)
const storage = getStorage(app);

// 4. EXPORT EVERYTHING
export { 
    // Auth
    auth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup,
    // Firestore
    db, 
    collection, 
    addDoc, 
    getDocs, 
    deleteDoc, 
    doc,
    getDoc,
    updateDoc,
    setDoc,
    query, 
    where, 
    limit, 
    orderBy, 
    serverTimestamp,
    // Storage
    storage,
    ref,
    uploadBytesResumable,
    getDownloadURL
};