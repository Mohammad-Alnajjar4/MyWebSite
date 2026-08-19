/* =============================================
   FIREBASE CONFIG — shared by script.js and admin.html
   -----------------------------------------------------
   This file exists so the config only has to be edited in
   ONE place. Previously it was pasted separately into both
   script.js and admin.html, which risked the two drifting
   out of sync.

   Replace the placeholder values below with your real
   Firebase project keys once the visitor-tracking backend
   is set up (Phase 2).
   ============================================= */

const firebaseConfig = {
  apiKey: "AIzaSyAMFqOG6F5R5ArlfMA6AgLX1_ZwfKhYeow",
  authDomain: "malnajjar-6ee95.firebaseapp.com",
  databaseURL: "https://malnajjar-6ee95-default-rtdb.firebaseio.com",
  projectId: "malnajjar-6ee95",
  storageBucket: "malnajjar-6ee95.firebasestorage.app",
  messagingSenderId: "359262730635",
  appId: "1:359262730635:web:e154d6cb4fb56fb645178e",
  measurementId: "G-M55SJ4L6T1"
};

// The Firebase SDK is loaded by script.js and admin.html when needed.
const isFirebaseConfigured = true;