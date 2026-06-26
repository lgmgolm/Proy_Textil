import { initializeApp } from 'firebase/app'

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyABNIFYaDf3X5J5TNAXV0L2uR4mUkheAnI",
  authDomain: "huayqui.firebaseapp.com",
  projectId: "huayqui",
  storageBucket: "huayqui.firebasestorage.app",
  messagingSenderId: "238500809581",
  appId: "1:238500809581:web:3acc67442b5b2276ad2864",
  measurementId: "G-7QCJ5Z700R"
};


const  app = initializeApp(firebaseConfig);

console.log(app)