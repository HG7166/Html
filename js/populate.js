import { db, collection, addDoc, getDocs, deleteDoc } from './firebase-config.js';

const vehicles = [
    // --- ROW 1 ---
    { name: "Hyundai Alcazar", price: 1677000, fuel: "Diesel", type: "SUV", image: "images/alcazar.avif", rating: 4.5 },
    { name: "Maruti Baleno", price: 666000, fuel: "Petrol", type: "Hatchback", image: "images/baleno.avif", rating: 4.2 },
    { name: "Mahindra BE.6e", price: 1800000, fuel: "Electric", type: "EV", image: "images/be6.avif", rating: 4.8 },
    { name: "Maruti Brezza", price: 834000, fuel: "Petrol", type: "SUV", image: "images/brezza.avif", rating: 4.4 },
    { name: "Hyundai Creta", price: 1099000, fuel: "Petrol", type: "SUV", image: "images/creta.avif", rating: 4.6 },
    { name: "Hyundai Creta EV", price: 1800000, fuel: "Electric", type: "EV", image: "images/creta-ev.avif", rating: 4.7 },
    { name: "Tata Curvv", price: 1200000, fuel: "Diesel", type: "SUV", image: "images/curvv.avif", rating: 4.5 },
    { name: "Tata Curvv EV", price: 1749000, fuel: "Electric", type: "EV", image: "images/curvv-ev.avif", rating: 4.6 },
    { name: "Renault Duster", price: 1000000, fuel: "Petrol", type: "SUV", image: "images/duster.avif", rating: 4.1 },
    { name: "Maruti Dzire", price: 656000, fuel: "Petrol", type: "Sedan", image: "images/dzire.avif", rating: 4.3 },
    { name: "Kia EV6", price: 6095000, fuel: "Electric", type: "EV", image: "images/ev6.avif", rating: 4.9 },
    { name: "Kia EV9", price: 12000000, fuel: "Electric", type: "EV", image: "images/ev9.avif", rating: 5.0 },

    // --- ROW 2 ---
    { name: "Hyundai Exter", price: 612000, fuel: "Petrol", type: "SUV", image: "images/exter.avif", rating: 4.2 },
    { name: "Toyota Fortuner", price: 3343000, fuel: "Diesel", type: "SUV", image: "images/fortuner.avif", rating: 4.8 },
    { name: "Maruti Fronx", price: 751000, fuel: "Petrol", type: "SUV", image: "images/fronx.avif", rating: 4.4 },
    { name: "Toyota Glanza", price: 686000, fuel: "Petrol", type: "Hatchback", image: "images/glanza.avif", rating: 4.2 },
    { name: "Maruti Grand Vitara", price: 1080000, fuel: "Hybrid", type: "SUV", image: "images/grand-vitara.avif", rating: 4.5 },
    { name: "Tata Harrier", price: 1549000, fuel: "Diesel", type: "SUV", image: "images/harrier.avif", rating: 4.6 },
    { name: "Toyota Hycross", price: 1892000, fuel: "Hybrid", type: "SUV", image: "images/hycross.avif", rating: 4.7 },
    { name: "Toyota Hyryder", price: 1114000, fuel: "Hybrid", type: "SUV", image: "images/hyryder.avif", rating: 4.4 },
    { name: "Maruti Invicto", price: 2521000, fuel: "Hybrid", type: "SUV", image: "images/invicto.webp", rating: 4.5 },
    { name: "Hyundai Ioniq 5", price: 4595000, fuel: "Electric", type: "EV", image: "images/ioniq5.avif", rating: 4.8 },
    { name: "Maruti Jimny", price: 1274000, fuel: "Petrol", type: "SUV", image: "images/jimny.avif", rating: 4.0 },

    // --- ROW 3 ---
    { name: "Renault Kiger", price: 649000, fuel: "Petrol", type: "SUV", image: "images/kiger.webp", rating: 4.1 },
    { name: "Skoda Kodiaq", price: 3850000, fuel: "Petrol", type: "SUV", image: "images/kodiaq.avif", rating: 4.7 },
    { name: "Skoda Kushaq", price: 1189000, fuel: "Petrol", type: "SUV", image: "images/kushaq.avif", rating: 4.5 },
    { name: "Nissan Magnite", price: 599000, fuel: "Petrol", type: "SUV", image: "images/magnite.avif", rating: 4.0 },
    { name: "Maruti eVitara", price: 2000000, fuel: "Electric", type: "EV", image: "images/maruti-evitara.avif", rating: 4.6 },
    { name: "Tata Nexon", price: 814000, fuel: "Petrol", type: "SUV", image: "images/nexon.avif", rating: 4.7 },
    { name: "Tata Nexon EV", price: 1449000, fuel: "Electric", type: "EV", image: "images/nexon-ev.avif", rating: 4.7 },
    { name: "Tata Punch EV", price: 1099000, fuel: "Electric", type: "EV", image: "images/punch-ev.avif", rating: 4.4 },
    { name: "Tata Safari", price: 1619000, fuel: "Diesel", type: "SUV", image: "images/safari.avif", rating: 4.7 },
    { name: "Mahindra Scorpio Classic", price: 1359000, fuel: "Diesel", type: "SUV", image: "images/scorpio.webp", rating: 4.6 },
    { name: "Mahindra Scorpio N", price: 1360000, fuel: "Diesel", type: "SUV", image: "images/scorpio-n.avif", rating: 4.8 },
    { name: "Kia Seltos", price: 1089000, fuel: "Diesel", type: "SUV", image: "images/seltos.avif", rating: 4.6 },

    // --- ROW 4 ---
    { name: "Skoda Slavia", price: 1153000, fuel: "Petrol", type: "Sedan", image: "images/slavia.avif", rating: 4.5 },
    { name: "Kia Sonet", price: 799000, fuel: "Petrol", type: "SUV", image: "images/sonet.webp", rating: 4.3 },
    { name: "Maruti Swift", price: 599000, fuel: "Petrol", type: "Hatchback", image: "images/swift.avif", rating: 4.4 },
    { name: "VW Taigun", price: 1169000, fuel: "Petrol", type: "SUV", image: "images/taigun.avif", rating: 4.6 },
    { name: "Mahindra Thar Roxx", price: 1299000, fuel: "Diesel", type: "SUV", image: "images/thar-roxx.avif", rating: 4.8 },
    { name: "Tata Tiago EV", price: 799000, fuel: "Electric", type: "EV", image: "images/tiago-ev.avif", rating: 4.3 },
    { name: "VW Tiguan", price: 3516000, fuel: "Petrol", type: "SUV", image: "images/tiguan.avif", rating: 4.5 },
    { name: "Hyundai Verna", price: 1096000, fuel: "Petrol", type: "Sedan", image: "images/verna.avif", rating: 4.6 },
    { name: "VW Virtus", price: 1155000, fuel: "Petrol", type: "Sedan", image: "images/virtus.avif", rating: 4.7 },
    { name: "Mahindra XEV 9e", price: 2500000, fuel: "Electric", type: "EV", image: "images/xev9e.avif", rating: 4.8 },
    { name: "Nissan X-Trail", price: 3500000, fuel: "Petrol", type: "SUV", image: "images/xtrail.avif", rating: 4.5 },
    { name: "Mahindra XUV 3XO", price: 749000, fuel: "Petrol", type: "SUV", image: "images/xuv3xo.avif", rating: 4.5 },

    // --- ROW 5 ---
    { name: "Mahindra XUV 3XO EV", price: 1300000, fuel: "Electric", type: "EV", image: "images/xuv3xoev.avif", rating: 4.6 },
    { name: "Mahindra XUV 7XO", price: 1500000, fuel: "Diesel", type: "SUV", image: "images/xuv7xo.webp", rating: 4.6 },
    { name: "Mahindra XUV700", price: 1403000, fuel: "Diesel", type: "SUV", image: "images/xuv700.avif", rating: 4.8 },
];

async function uploadInventory() {
    console.log("🚀 Starting database update...");

    try {
        // 1. CLEAR existing data
        const collectionRef = collection(db, "vehicles");
        const snapshot = await getDocs(collectionRef);
        console.log(`Found ${snapshot.size} existing vehicles. Deleting...`);
        const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
        console.log("✅ Old data cleared.");

        // 2. UPLOAD new list
        console.log(`Uploading ${vehicles.length} new vehicles...`);
        const uploadPromises = vehicles.map(car => addDoc(collectionRef, car));
        await Promise.all(uploadPromises);

        console.log("🎉 SUCCESS! All vehicles uploaded.");
        alert("Database updated! You can now delete the script line from index.html.");

    } catch (error) {
        console.error("❌ Error updating database:", error);
        alert("Error updating database. Check console.");
    }
}

// Run immediately
uploadInventory();