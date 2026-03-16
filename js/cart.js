// Add these imports at the very top of js/cart.js
import { auth, db } from './firebase-config.js'; 
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/9.21.0/firebase-firestore.js";

// 1. SELECT DOM ELEMENTS
const cartList = document.getElementById('cart-list');
const emptyState = document.getElementById('empty-cart');
const summaryBox = document.getElementById('order-summary');

// Summary fields
const sumCount = document.getElementById('summary-count');
const sumSubtotal = document.getElementById('summary-subtotal');
const sumTax = document.getElementById('summary-tax');
const sumTotal = document.getElementById('summary-total');

// 2. LOAD DATA (Now loading both Cars and Fluids)
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let fluids = JSON.parse(localStorage.getItem('myCart')) || []; // Assuming fluids are saved under 'myCart'

// Helper function to prevent NaN errors if price has symbols like 'Rs.' or '₹'
function cleanPrice(price) {
    if (!price) return 0;
    const cleaned = price.toString().replace(/[^0-9.]/g, '');
    return Number(cleaned) || 0;
}

// 3. RENDER FUNCTION
function renderCart() {
    // A. Handle Empty State
    if (cart.length === 0 && fluids.length === 0) {
        cartList.innerHTML = '';
        emptyState.style.display = 'block'; // Show "Empty" message
        summaryBox.style.display = 'none';  // Hide Summary sidebar
        updateBadge();
        return;
    }

    // B. Handle Populated Cart
    emptyState.style.display = 'none';
    summaryBox.style.display = 'block';
    
    // FIX: Must initialize htmlContent as an empty string before appending to it!
    let htmlContent = '';

    // Render Vehicles
    if (cart.length > 0) {
        htmlContent += cart.map((item, index) => `
            <div class="cart-item">
                <img src="${item.image || 'https://placehold.co/180x120?text=No+Image'}" alt="${item.name}">
                
                <div class="item-details">
                    <div><span style="font-size: 1rem; font-weight: bold; background: #e3f2fd; color: #1976d2; padding: 3px 8px; border-radius: 4px; display: inline-block; margin-bottom: 5px;">VEHICLE</span></div>
                    <h3>${item.name}</h3>
                    <div class="price">₹${cleanPrice(item.price).toLocaleString('en-IN')}</div>
                    <div class="meta">
                        <span style="margin-right:15px"><i class="fas fa-gas-pump"></i> ${item.fuel || 'N/A'}</span>
                        <span><i class="fas fa-cog"></i> ${item.transmission || 'N/A'}</span>
                    </div>
                </div>

                <button class="remove-btn" onclick="removeVehicle(${index})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `).join('');
    }

    // Render Fluids
    if (fluids.length > 0) {
        htmlContent += fluids.map((item, index) => `
            <div class="cart-item">
                <img src="${item.image || 'https://placehold.co/180x120?text=No+Image'}" alt="${item.name || item.title}">
                
                <div class="item-details">
                    <div><span style="font-size: 1rem; font-weight: bold; background: #e8f5e9; color: #2e7d32; padding: 3px 8px; border-radius: 4px; display: inline-block; margin-bottom: 5px;">PRODUCT</span></div>
                    <h3>${item.name || item.title || 'Accessory'}</h3>
                    <div class="price">₹${cleanPrice(item.price).toLocaleString('en-IN')}</div>
                    <div class="meta">
                        <span style="margin-right:15px">${item.grade || 'Standard'}</span>
                        <span>${item.type || 'Essential'}</span>
                    </div>
                </div>

                <button class="remove-btn" onclick="removeFluid(${index})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `).join('');
    }

    cartList.innerHTML = htmlContent;

    // C. Update Totals
    updateTotals();
    updateBadge();
}

// 4. CALCULATE TOTALS
function updateTotals() {
    let subtotal = 0;
    
    // Add up cars and fluids
    cart.forEach(item => subtotal += cleanPrice(item.price));
    fluids.forEach(item => subtotal += cleanPrice(item.price));

    const tax = subtotal * 0.18; // 18% Tax
    const total = subtotal + tax;

    if (sumCount) sumCount.innerText = cart.length + fluids.length;
    if (sumSubtotal) sumSubtotal.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
    if (sumTax) sumTax.innerText = `₹${tax.toLocaleString('en-IN')}`;
    if (sumTotal) sumTotal.innerText = `₹${total.toLocaleString('en-IN')}`;
}

// 5. UPDATE NAV BADGE (Syncs with Main.js)
function updateBadge() {
    const badge = document.getElementById('cart-count');
    if(badge) badge.innerText = cart.length + fluids.length;
}

// --- GLOBAL FUNCTIONS (Attached to Window for HTML onclick access) ---

// Keep original removeItem as a fallback for existing HTML structure
window.removeItem = function(index) {
    window.removeVehicle(index); 
};

// Remove Vehicle
window.removeVehicle = function(index) {
    if(confirm("Remove this vehicle from bookings?")) {
        cart.splice(index, 1); // Remove item from array
        localStorage.setItem('cart', JSON.stringify(cart)); // Save to memory
        renderCart(); // Re-draw page
    }
};

// Remove Fluid
window.removeFluid = function(index) {
    if(confirm("Remove this product from cart?")) {
        fluids.splice(index, 1); 
        localStorage.setItem('myCart', JSON.stringify(fluids)); 
        renderCart(); 
    }
};

// --- CHECKOUT LOGIC ---
window.openCheckout = async function() {
    // 1. Check if Cart is Empty
    if(cart.length === 0 && fluids.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    // 2. CHECK LOGIN STATUS
    const user = auth.currentUser;
    
    if (!user) {
        // If not logged in, save their spot and send to login
        const confirmLogin = confirm("You must be logged in to request a quotation. Go to Login page?");
        if(confirmLogin) {
            window.location.href = "login.html";
        }
        return;
    }

    // 3. IF LOGGED IN: SAVE ORDER TO FIREBASE
    try {
        // Prepare Order Data
        const orderData = {
            userId: user.uid,
            userName: user.displayName || "Valued Customer",
            userEmail: user.email,
            items: cart,     // The array of cars
            fluids: fluids,  // The array of fluids
            total: document.getElementById('summary-total').innerText,
            date: new Date().toISOString(),
            status: "Pending" // Sales team will see this
        };

        // Save to 'bookings' collection in Firestore
        await addDoc(collection(db, "bookings"), orderData);

        // 4. SHOW SUCCESS MODAL
        document.getElementById('checkout-modal').style.display = 'flex';
        
        // 5. CLEAR CART (Clear both local storage keys)
        localStorage.removeItem('cart');
        localStorage.removeItem('myCart');
        cart = []; 
        fluids = []; 
        updateBadge(); // Update badge to 0
        renderCart();  // Show empty state behind modal

    } catch (error) {
        console.error("Order Error:", error);
        alert("Failed to submit request. Please try again.");
    }
};

// Close Modal
window.closeModal = function() {
    document.getElementById('checkout-modal').style.display = 'none';
};

// INITIAL RUN
renderCart();