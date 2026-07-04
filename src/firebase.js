// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBpb4hW-rKqZcKPRihXS0tCtmyithoRmCE",
  authDomain: "duo-vision-3b78b.firebaseapp.com",
  projectId: "duo-vision-3b78b",
  storageBucket: "duo-vision-3b78b.firebasestorage.app",
  messagingSenderId: "622408748528",
  appId: "1:622408748528:web:184766b90aab371b71a135",
  measurementId: "G-VJXDXPCDT9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);