import { db, collection, addDoc } from './firebase-config.js';

// The Master Inventory List
// Based on your screenshot images
const vehicles = [
    // --- EVs (Electric Vehicles) ---
    {
        name: "Tata Nexon.ev",
        price: 1474000,
        category: "EV",
        type: "SUV",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/nexon-ev.avif",
        rating: 4.8
    },
    {
        name: "Tata Punch.ev",
        price: 1099000,
        category: "EV",
        type: "SUV",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/punch-ev.avif",
        rating: 4.7
    },
    {
        name: "Tata Curvv.ev",
        price: 1749000,
        category: "EV",
        type: "SUV",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/curvv-ev.avif",
        rating: 4.9
    },
    {
        name: "Hyundai Creta EV",
        price: 1850000,
        category: "EV",
        type: "SUV",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/creta-ev.avif",
        rating: 4.8
    },
    {
        name: "Kia EV6",
        price: 6095000,
        category: "EV",
        type: "SUV",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/ev6.avif",
        rating: 5.0
    },
    {
        name: "Kia EV9",
        price: 12900000,
        category: "EV",
        type: "Luxury",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/ev9.avif",
        rating: 5.0
    },
    {
        name: "Maruti e-Vitara",
        price: 2200000,
        category: "EV",
        type: "SUV",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/maruti-evitara.avif",
        rating: 4.6
    },
    {
        name: "Tata Tiago.ev",
        price: 799000,
        category: "EV",
        type: "Hatchback",
        fuel: "Electric",
        transmission: "Automatic",
        image: "images/tiago-ev.avif",
        rating: 4.5
    },

    // --- SUVs ---
    {
        name: "Mahindra Scorpio-N",
        price: 1360000,
        category: "SUV",
        type: "SUV",
        fuel: "Diesel",
        transmission: "Manual/Auto",
        image: "images/scorpio-n.avif",
        rating: 4.9
    },
    {
        name: "Mahindra Thar Roxx",
        price: 1299000,
        category: "SUV",
        type: "Off-Road",
        fuel: "Diesel",
        transmission: "Manual",
        image: "images/thar-roxx.avif",
        rating: 4.9
    },
    {
        name: "Mahindra XUV700",
        price: 1399000,
        category: "SUV",
        type: "SUV",
        fuel: "Petrol/Diesel",
        transmission: "Manual/Auto",
        image: "images/xuv700.avif",
        rating: 4.8
    },
    {
        name: "Toyota Fortuner",
        price: 3343000,
        category: "SUV",
        type: "SUV",
        fuel: "Diesel",
        transmission: "Automatic",
        image: "images/fortuner.avif",
        rating: 4.7
    },
    {
        name: "Hyundai Creta",
        price: 1099000,
        category: "SUV",
        type: "SUV",
        fuel: "Petrol/Diesel",
        transmission: "Manual/Auto",
        image: "images/creta.avif",
        rating: 4.8
    },
    {
        name: "Maruti Grand Vitara",
        price: 1070000,
        category: "SUV",
        type: "SUV",
        fuel: "Hybrid",
        transmission: "Automatic",
        image: "images/grand-vitara.avif",
        rating: 4.6
    },
    {
        name: "Tata Harrier",
        price: 1549000,
        category: "SUV",
        type: "SUV",
        fuel: "Diesel",
        transmission: "Automatic",
        image: "images/harrier.avif",
        rating: 4.7
    },
    {
        name: "Maruti Brezza",
        price: 829000,
        category: "SUV",
        type: "SUV",
        fuel: "Petrol",
        transmission: "Manual",
        image: "images/brezza.avif",
        rating: 4.5
    },

    // --- Sedans & Hatchbacks ---
    {
        name: "Hyundai Verna",
        price: 1100000,
        category: "Sedan",
        type: "Sedan",
        fuel: "Petrol",
        transmission: "Manual/Auto",
        image: "images/verna.avif",
        rating: 4.7
    },
    {
        name: "Volkswagen Virtus",
        price: 1156000,
        category: "Sedan",
        type: "Sedan",
        fuel: "Petrol",
        transmission: "DSG",
        image: "images/virtus.avif",
        rating: 4.8
    },
    {
        name: "Skoda Slavia",
        price: 1163000,
        category: "Sedan",
        type: "Sedan",
        fuel: "Petrol",
        transmission: "Manual/Auto",
        image: "images/slavia.avif",
        rating: 4.7
    },
    {
        name: "Maruti Baleno",
        price: 666000,
        category: "Hatchback",
        type: "Hatchback",
        fuel: "Petrol",
        transmission: "AMT",
        image: "images/baleno.avif",
        rating: 4.4
    },
    {
        name: "Maruti Swift",
        price: 599000,
        category: "Hatchback",
        type: "Hatchback",
        fuel: "Petrol",
        transmission: "AMT",
        image: "images/swift.avif",
        rating: 4.3
    }
];

// --- The Upload Function ---
async function uploadData() {
    console.log("🚀 Starting Cloud Upload...");
    const vehiclesCollection = collection(db, "vehicles");

    let count = 0;
    for (const car of vehicles) {
        try {
            // Add car to Firestore
            const docRef = await addDoc(vehiclesCollection, car);
            console.log(`✅ Uploaded: ${car.name} (ID: ${docRef.id})`);
            count++;
        } catch (error) {
            console.error(`❌ Error uploading ${car.name}:`, error);
        }
    }
    
    alert(`🎉 Success! Uploaded ${count} vehicles to the Database.`);
}

// Attach to window so we can call it from the browser console
window.uploadData = uploadData;