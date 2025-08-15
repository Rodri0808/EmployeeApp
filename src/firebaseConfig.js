// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAP0ZkN7wJNq8ezX_rdONEfogge0zEquPE",
  authDomain: "employeeapp-a3aba.firebaseapp.com",
  projectId: "employeeapp-a3aba",
  storageBucket: "employeeapp-a3aba.firebasestorage.app",
  messagingSenderId: "403652395299",
  appId: "1:403652395299:web:125a48cfd7bbaaacc38c96",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
