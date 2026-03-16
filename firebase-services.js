// firebase-services.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// 1. Your Firebase Configuration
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
const db = getFirestore(app);

// --------------------------------------------------------
// UI LOGIC (Navigation, Accordion, Cart Badge)
// --------------------------------------------------------

// Navigation Logic
const menuBtn = document.querySelector('.menu-btn');
const navbar = document.querySelector('.navbar');
const navLinks = document.querySelector('.nav-links');

if (menuBtn) {
    menuBtn.onclick = () => {
        menuBtn.classList.toggle('fa-times');
        navbar.classList.toggle('active');
        if(navLinks.style.display === 'flex'){
            navLinks.style.display = 'none';
        } else {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'column';
        }
    }
}

// Header Cart Badge Logic
// Attached to window so it can be updated after a successful booking
window.updateCartBadge = function() {
    let cart = JSON.parse(localStorage.getItem('myCart')) || [];
    let bookings = JSON.parse(localStorage.getItem('myBookingList')) || [];
    let total = cart.length + bookings.length;
    const badge = document.getElementById('cart-badge');
    if (badge) badge.innerText = total;
}
window.updateCartBadge(); // Run on page load

// FAQ Accordion Logic
const headers = document.querySelectorAll('.accordion-header');
headers.forEach(header => {
    header.addEventListener('click', () => {
        const body = header.nextElementSibling;
        header.classList.toggle('active');
        if (header.classList.contains('active')) {
            body.style.maxHeight = body.scrollHeight + "px";
        } else {
            body.style.maxHeight = 0;
        }
    });
});

// --------------------------------------------------------
// MODAL & FIREBASE SUBMISSION LOGIC
// --------------------------------------------------------

const modal = document.getElementById('booking-modal');
const serviceInput = document.getElementById('service-input');

// Attach to 'window' so inline onclick="openBooking('...')" in your HTML works
window.openBooking = function(serviceName) {
    if (serviceInput && modal) {
        serviceInput.value = serviceName;
        modal.style.display = 'flex';
    }
}

window.closeBooking = function() {
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal if clicking outside the white box
window.onclick = function(event) {
    if (event.target == modal) {
        window.closeBooking();
    }
}

// Handle Booking Submission
const bookingForm = document.getElementById('booking-form');

if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Show loading state on button
        const submitBtn = bookingForm.querySelector('.btn-submit');
        const originalText = submitBtn.innerText;
        submitBtn.innerText = "Processing...";
        submitBtn.disabled = true;

        // Collect Form Data
        const serviceVal = document.getElementById('service-input').value;
        const nameVal = document.getElementById('name-input').value;
        const phoneVal = document.getElementById('phone-input').value;
        const dateVal = document.getElementById('date-input').value;

        try {
            // 1. Push to Firebase Firestore
            await addDoc(collection(db, "bookings"), {
                service: serviceVal,
                customerName: nameVal,
                phone: phoneVal,
                date: dateVal,
                status: "Pending",
                type: "Service",
                timestamp: serverTimestamp()
            });

            // 2. Keep saving to local storage so your Cart Badge keeps working
            const booking = {
                id: Date.now(),
                service: serviceVal,
                name: nameVal,
                phone: phoneVal,
                date: dateVal,
                status: 'Pending',
                type: 'Service'
            };
            let myBookings = JSON.parse(localStorage.getItem('myBookingList')) || [];
            myBookings.push(booking);
            localStorage.setItem('myBookingList', JSON.stringify(myBookings));

            // 3. Success Feedback
            alert(`✅ Booking Confirmed via Firebase!\n\nService: ${serviceVal}\nDate: ${dateVal}\n\nWe will contact you at ${phoneVal} shortly.`);
            
            // 4. Reset Form & Close Modal
            bookingForm.reset();
            window.closeBooking(); 
            window.updateCartBadge();

        } catch (error) {
            console.error("Firebase Error: ", error);
            alert("There was an error saving your booking to the database. Please check your console.");
        } finally {
            // Restore button state
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });
}