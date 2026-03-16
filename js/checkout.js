import { db, collection, addDoc, serverTimestamp, auth } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Security Check: Redirect if not logged in
    auth.onAuthStateChanged((user) => {
        if (!user) {
            alert("You must be logged in to checkout.");
            window.location.href = "login.html";
        } else {
            // Auto-fill email if logged in
            const emailField = document.getElementById('email');
            if (emailField) emailField.value = user.email;
        }
    });

    // 2. Load Total Amount for Display
    loadOrderSummary();
});

function loadOrderSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        window.location.href = "inventory.html"; // Redirect if empty
        return;
    }

    let subtotal = 0;
    cart.forEach(item => subtotal += Number(item.price));
    
    const tax = subtotal * 0.18;
    const total = subtotal + tax;

    // Display formatted total on the Pay button
    const btn = document.getElementById('pay-btn');
    const fmtTotal = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumSignificantDigits: 10 }).format(total);
    if(btn) btn.innerText = `Pay ${fmtTotal} & Place Order`;
}

// --- 3. Handle Form Submission ---
const form = document.getElementById('checkout-form');

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = document.getElementById('pay-btn');
        btn.disabled = true;
        btn.innerText = "Processing Order...";

        try {
            // A. Get User Details
            const user = auth.currentUser;
            if (!user) throw new Error("User not logged in");

            const formData = {
                fullName: document.getElementById('fullname').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                city: document.getElementById('city').value,
                zip: document.getElementById('zip').value,
                paymentMethod: document.getElementById('payment').value
            };

            // B. Get Cart Details
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            
            // Calculate final numbers
            let subtotal = 0;
            cart.forEach(item => subtotal += Number(item.price));
            const total = subtotal + (subtotal * 0.18);

            // C. Create Order Object
            const orderData = {
                userId: user.uid,
                userEmail: user.email,
                customerDetails: formData,
                items: cart, // Save exact items
                amount: total,
                status: "Pending", // Default status
                createdAt: serverTimestamp() // Database time
            };

            // D. Save to Firebase "orders" collection
            const docRef = await addDoc(collection(db, "orders"), orderData);
            console.log("Order placed with ID: ", docRef.id);

            // E. Success! Clear Cart and Redirect
            localStorage.removeItem('cart');
            window.location.href = "success.html?orderId=" + docRef.id;

        } catch (error) {
            console.error("Order Error:", error);
            alert("Failed to place order: " + error.message);
            btn.disabled = false;
            btn.innerText = "Try Again";
        }
    });
}