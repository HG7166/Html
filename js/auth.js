// 1. Import Authentication Functions
import { auth, db } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    updateProfile,
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/9.21.0/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/9.21.0/firebase-firestore.js";

// 2. REGISTER USER
const regForm = document.getElementById('form-signup');
if (regForm) {
    regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-pass').value;
        const errorMsg = document.getElementById('reg-error');

        try {
            // A. Create User in Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            const user = userCredential.user;

            // B. Update Display Name
            await updateProfile(user, { displayName: name });

            // C. Save User to Firestore (Optional but recommended for Profile page)
            await setDoc(doc(db, "users", user.uid), {
                name: name,
                email: email,
                createdAt: new Date()
            });

            alert("Account Created! Redirecting...");
            window.location.href = "cart.html"; // Send them to cart to finish order

        } catch (error) {
            console.error(error);
            errorMsg.style.display = 'block';
            errorMsg.innerText = error.message.replace('Firebase:', '');
        }
    });
}

// 3. LOGIN USER
const loginForm = document.getElementById('form-signin');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-pass').value;
        const errorMsg = document.getElementById('login-error');

        try {
            await signInWithEmailAndPassword(auth, email, pass);
            // If successful, onAuthStateChanged (in other files) handles the UI
            // But we redirect here manually for better UX
            window.location.href = "cart.html"; 
        } catch (error) {
            console.error(error);
            errorMsg.style.display = 'block';
            errorMsg.innerText = "Invalid Email or Password";
        }
    });
}

// 4. GLOBAL AUTH CHECK (For Logout Button in Navbar)
// Add this to your main.js or include this file in pages with a Logout button
export function logoutUser() {
    signOut(auth).then(() => {
        alert("Logged Out Successfully");
        window.location.href = "index.html";
    }).catch((error) => {
        console.error("Logout Error", error);
    });
}

// Make logout available to HTML buttons
window.logoutUser = logoutUser;