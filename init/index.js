require("dotenv").config();
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const { calculateSustainabilityScore } = require("../utils/ratings.js");

const Mongo_URL = process.env.MONGO_URL || "mongodb://localhost:27017/Nestify";

function enrichListings(rawListings, ownerId) {
    return rawListings.map((item, idx) => {
        const checklist = {
            hasSolar: idx % 2 === 0,
            wasteSegregation: idx % 3 !== 0,
            rainwaterHarvesting: idx % 4 === 0,
            energyEfficientAppliances: true,
            publicTransportAccess: idx % 2 === 1,
            waterSavingFixtures: idx % 3 === 0,
        };
        const sustainabilityRating = calculateSustainabilityScore(checklist);

        return {
            ...item,
            city: item.city || item.location,
            images: item.images && item.images.length ? item.images : (item.image ? [item.image] : []),
            category: idx % 4 === 0 ? "shared" : "normal",
            maxGuests: (idx % 4) + 2,
            meals: {
                types: idx % 2 === 0 ? ["veg"] : ["veg", "nonveg"],
                options: idx % 3 === 0 ? ["breakfast", "dinner"] : ["breakfast"],
            },
            status: "approved",
            sustainabilityChecklist: checklist,
            sustainabilityRating,
            sustainabilityVerified: sustainabilityRating >= 3,
            womenSafetyRating: {
                average: Number((4.0 + (idx % 10) * 0.1).toFixed(1)),
                count: (idx % 5) + 2,
                ratings: [],
            },
            reviewRating: {
                average: Number((4.1 + (idx % 9) * 0.1).toFixed(1)),
                count: (idx % 7) + 3,
            },
            ...(ownerId ? { UserID: ownerId } : {}),
        };
    });
}

async function getOrCreateDemoHost() {
    let host = await User.findOne({ email: "host@nestify.com" });
    if (!host) {
        host = new User({
            username: "Nestify Demo Host",
            email: "host@nestify.com",
            gender: "prefer-not-to-say",
        });
        await User.register(host, "DemoHost@123");
        console.log("Created demo host user: host@nestify.com");
    }
    return host;
}

async function initDB() {
    await mongoose.connect(Mongo_URL);
    console.log("Database Connected!");

    const host = await getOrCreateDemoHost();
    const enrichedData = enrichListings(initData.data, host._id);

    await Listing.deleteMany({});
    const inserted = await Listing.insertMany(enrichedData);
    console.log(`Initialized ${inserted.length} approved listings.`);
}

initDB()
    .catch((err) => {
        console.log("Some error occurred:", err.message);
    })
    .finally(() => {
        mongoose.connection.close();
    });