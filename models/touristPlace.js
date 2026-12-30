
const mongoose = require("mongoose");

const touristPlaceSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    images: [
        {
            url: String,
            filename: String
        }
    ],

    city: {
        type: String,
        required: true,
        trim: true
    },

    state: {
        type: String,
        required: true,
        trim: true
    },

    country: {
        type: String,
        default: "India"
    },

    category: {
        type: String,
        required: true,
        enum: [
            "Historical",
            "Nature",
            "Adventure",
            "Spiritual",
            "Beaches",
            "Wildlife",
            "Waterfalls",
            "Hill Stations"
        ]
    },

    entryFee: {
        type: Number,
        default: 0,
        min: 0
    },

    visitingHours: {
        type: String
    },

    bestSeason: {
        type: String
    },

    location: {
        latitude: Number,
        longitude: Number
    }

}, { timestamps: true });

const TouristPlace = mongoose.model("TouristPlace", touristPlaceSchema);

module.exports = TouristPlace;
