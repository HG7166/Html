import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.21.0/firebase-auth.js";
import { collection, query, where, getDocs, orderBy } from "https://www.gstatic.com/firebasejs/9.21.0/firebase-firestore.js";

// 1. CHECK IF USER IS LOGGED IN
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // A. User is logged in -> Update UI
        console.log("Profile Loaded for:", user.email);
        
        // Update Name & Email on the left card
        document.getElementById('profile-name').innerText = user.displayName || "Valued User";
        document.getElementById('profile-email').innerText = user.email;

        // B. Fetch Their Bookings
        loadUserBookings(user.uid);

    } else {
        // C. No user? Kick them to login page
        window.location.href = "login.html";
    }
});

// 2. FUNCTION TO FETCH BOOKINGS
async function loadUserBookings(userId) {
    const listContainer = document.getElementById('bookings-list');
    
    try {
        // Query: Get documents from 'bookings' where userId matches the logged-in user
        const q = query(
            collection(db, "bookings"), 
            where("userId", "==", userId)
        );

        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            listContainer.innerHTML = `<div style="text-align:center; padding:30px;">
                <i class="fa-solid fa-folder-open" style="font-size:2rem; color:#ddd; margin-bottom:10px;"></i>
                <p>No bookings found yet.</p>
                <a href="index.html#cars" style="color:#ff4d30;">Browse Cars</a>
            </div>`;
            return;
        }

        // Clear loading text
        listContainer.innerHTML = "";

        // Loop through each booking and create HTML
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const date = new Date(data.date).toLocaleDateString();
            
            // Create a list of car names from the 'items' array
            const carNames = data.items.map(item => item.name).join(", ");
            
            const html = `
                <div class="booking-item">
                    <div class="booking-info">
                        <h4>${carNames}</h4>
                        <p>Total: <strong>${data.total}</strong> • Date: ${date}</p>
                    </div>
                    <span class="status-badge status-pending">${data.status || 'Pending'}</span>
                </div>
            `;
            listContainer.innerHTML += html;
        });

    } catch (error) {
        console.error("Error fetching bookings:", error);
        listContainer.innerHTML = "<p style='color:red;'>Failed to load history.</p>";
    }
}

// 3. LOGOUT FUNCTIONALITY
function triggerLogout() {
    const confirmLogout = confirm("Are you sure you want to log out?");
    if(confirmLogout) {
        signOut(auth).then(() => {
            window.location.href = "index.html";
        }).catch((error) => {
            console.error("Logout error", error);
        });
    }
}

// Attach logout to buttons
document.getElementById('main-logout-btn').addEventListener('click', triggerLogout);
document.getElementById('nav-logout-btn').addEventListener('click', triggerLogout);