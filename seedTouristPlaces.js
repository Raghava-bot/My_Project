const mongoose = require("mongoose");
const TouristPlace = require("./models/touristPlace");
require("dotenv").config();

const touristPlaces = [
    {
        name: "Araku Valley",
        description: "A beautiful hill station known for coffee plantations, scenic valleys and waterfalls.",
        city: "Araku",
        state: "Andhra Pradesh",
        category: "Hill Stations",
        entryFee: 10,
        visitingHours: "6 AM - 5 PM",
        bestSeason: "October - March",
        location: { latitude: 18.3276, longitude: 82.8765 }
    },
    {
        name: "Tirumala Temple",
        description: "One of India's most famous pilgrimage destinations dedicated to Lord Venkateswara.",
        city: "Tirupati",
        state: "Andhra Pradesh",
        category: "Spiritual",
        entryFee: 0,
        visitingHours: "Open throughout the day",
        bestSeason: "September - March",
        location: { latitude: 13.6830, longitude: 79.3470 }
    },
    {
        name: "Borra Caves",
        description: "Ancient limestone caves featuring impressive stalactite and stalagmite formations.",
        city: "Ananthagiri",
        state: "Andhra Pradesh",
        category: "Nature",
        entryFee: 60,
        visitingHours: "10 AM - 5 PM",
        bestSeason: "October - March",
        location: { latitude: 18.2800, longitude: 83.0390 }
    },
    {
        name: "RK Beach",
        description: "A popular beach destination known for its coastline and beautiful sunrise views.",
        city: "Visakhapatnam",
        state: "Andhra Pradesh",
        category: "Beaches",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "November - February",
        location: { latitude: 17.7126, longitude: 83.3230 }
    },
    {
        name: "Hampi",
        description: "A UNESCO World Heritage Site famous for ancient Vijayanagara Empire ruins and temples.",
        city: "Hampi",
        state: "Karnataka",
        category: "Historical",
        entryFee: 0,
        visitingHours: "6 AM - 6 PM",
        bestSeason: "October - February",
        location: { latitude: 15.3350, longitude: 76.4600 }
    },
    {
        name: "Mysore Palace",
        description: "A magnificent royal palace famous for its architecture and historical significance.",
        city: "Mysuru",
        state: "Karnataka",
        category: "Historical",
        entryFee: 100,
        visitingHours: "10 AM - 5:30 PM",
        bestSeason: "October - March",
        location: { latitude: 12.3052, longitude: 76.6552 }
    },
    {
        name: "Coorg",
        description: "A scenic hill destination known for coffee estates, green landscapes and waterfalls.",
        city: "Madikeri",
        state: "Karnataka",
        category: "Hill Stations",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "October - March",
        location: { latitude: 12.4244, longitude: 75.7382 }
    },
    {
        name: "Ooty",
        description: "A popular hill station featuring tea gardens, lakes and scenic mountain views.",
        city: "Ooty",
        state: "Tamil Nadu",
        category: "Hill Stations",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "October - June",
        location: { latitude: 11.4102, longitude: 76.6950 }
    },
    {
        name: "Marina Beach",
        description: "One of India's longest urban beaches, located along the Bay of Bengal.",
        city: "Chennai",
        state: "Tamil Nadu",
        category: "Beaches",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "November - February",
        location: { latitude: 13.0500, longitude: 80.2824 }
    },
    {
        name: "Meenakshi Amman Temple",
        description: "A historic temple famous for its colorful towers and Dravidian architecture.",
        city: "Madurai",
        state: "Tamil Nadu",
        category: "Spiritual",
        entryFee: 0,
        visitingHours: "5 AM - 12:30 PM, 4 PM - 9:30 PM",
        bestSeason: "October - March",
        location: { latitude: 9.9195, longitude: 78.1193 }
    },
    {
        name: "Munnar",
        description: "A beautiful hill station surrounded by tea plantations and mist-covered mountains.",
        city: "Munnar",
        state: "Kerala",
        category: "Hill Stations",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "September - March",
        location: { latitude: 10.0889, longitude: 77.0595 }
    },
    {
        name: "Alleppey Backwaters",
        description: "Famous for scenic backwaters, houseboats and traditional Kerala landscapes.",
        city: "Alappuzha",
        state: "Kerala",
        category: "Nature",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "November - February",
        location: { latitude: 9.4981, longitude: 76.3388 }
    },
    {
        name: "Charminar",
        description: "A historic monument and iconic landmark known for its four grand arches.",
        city: "Hyderabad",
        state: "Telangana",
        category: "Historical",
        entryFee: 25,
        visitingHours: "9 AM - 5:30 PM",
        bestSeason: "October - February",
        location: { latitude: 17.3616, longitude: 78.4747 }
    },
    {
        name: "Goa Beaches",
        description: "Famous coastal destinations offering beautiful beaches and water activities.",
        city: "North Goa",
        state: "Goa",
        category: "Beaches",
        entryFee: 0,
        visitingHours: "Open all day",
        bestSeason: "November - February",
        location: { latitude: 15.2993, longitude: 74.1240 }
    },
    {
        name: "Jaipur City Palace",
        description: "A historic royal palace showcasing Rajasthani and Mughal architectural styles.",
        city: "Jaipur",
        state: "Rajasthan",
        category: "Historical",
        entryFee: 200,
        visitingHours: "9:30 AM - 5 PM",
        bestSeason: "October - March",
        location: { latitude: 26.9258, longitude: 75.8237 }
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.ATLASDB_URL);

        console.log("Connected to MongoDB");

        let insertedCount = 0;
        let skippedCount = 0;

        for (const place of touristPlaces) {
            const existingPlace = await TouristPlace.findOne({
                name: place.name
            });

            if (existingPlace) {
                skippedCount++;
                continue;
            }

            await TouristPlace.create(place);
            insertedCount++;
        }

        console.log(`Inserted: ${insertedCount}`);
        console.log(`Skipped duplicates: ${skippedCount}`);

    } catch (error) {
        console.error("Seeding failed:", error);
    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
    }
};

seedDB();