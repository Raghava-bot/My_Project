const TouristPlace = require("../models/touristPlace.js");
const ExpressError = require("../utils/ExpressError.js");


// Fetch all tourist places with search and filters
module.exports.getAllTouristPlaces = async (req, res) => {

    const { search, category, city, state } = req.query;

    let filter = {};

    if (search) {
        filter.name = { $regex: search, $options: "i" };
    }

    if (category) {
        filter.category = category;
    }

    if (city) {
        filter.city = { $regex: city, $options: "i" };
    }

    if (state) {
        filter.state = { $regex: state, $options: "i" };
    }

    const touristPlaces = await TouristPlace.find(filter)
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: touristPlaces.length,
        data: touristPlaces
    });
};


// Fetch a single tourist place by ID
module.exports.getTouristPlaceById = async (req, res) => {

    const { id } = req.params;

    const touristPlace = await TouristPlace.findById(id);
    console.log(touristPlace);

    if (!touristPlace) {
        return res.status(404).json({
            success: false,
            message: "Tourist place not found"
        });
    }

    res.status(200).json({
        success: true,
        data: touristPlace
    });
    
};
// Create a new tourist place
module.exports.createTouristPlace = async (req, res, next) => {

    const {
        name,
        description,
        city,
        state,
        country,
        category,
        entryFee,
        visitingHours,
        bestSeason,
        latitude,
        longitude
    } = req.body;

    // Validate required fields
    if (!name || !description || !city || !state || !category) {
        return next(
            new ExpressError(400, "Please provide all required fields")
        );
    }

    // Validate images
    if (!req.files || req.files.length === 0) {
        return next(
            new ExpressError(400, "Please upload at least one image")
        );
    }

    // Prepare image data
    const images = req.files.map(file => ({
        url: file.path,
        filename: file.filename
    }));

    // Create tourist place
    const newTouristPlace = new TouristPlace({

        name,
        description,
        city,
        state,
        country: country || "India",
        category,

        images,

        entryFee: entryFee || 0,
        visitingHours,
        bestSeason,

        location: {
            latitude: latitude ? Number(latitude) : undefined,
            longitude: longitude ? Number(longitude) : undefined
        }

    });

    const savedPlace = await newTouristPlace.save();

    res.status(201).json({
        success: true,
        message: "Tourist place created successfully",
        data: savedPlace
    });
};
const { cloudinary } = require("../cloudConfig.js");

// Update tourist place
// Update tourist place
module.exports.updateTouristPlace = async (req, res, next) => {
    try {
        const { id } = req.params;

        const {
            name,
            description,
            city,
            state,
            country,
            category,
            entryFee,
            visitingHours,
            bestSeason,
            latitude,
            longitude
        } = req.body;

        const touristPlace = await TouristPlace.findById(id);

        if (!touristPlace) {
            return res.status(404).json({
                success: false,
                message: "Tourist place not found"
            });
        }

        // Update basic information
        touristPlace.name = name ?? touristPlace.name;
        touristPlace.description = description ?? touristPlace.description;
        touristPlace.city = city ?? touristPlace.city;
        touristPlace.state = state ?? touristPlace.state;
        touristPlace.country = country ?? touristPlace.country;
        touristPlace.category = category ?? touristPlace.category;
        touristPlace.entryFee = entryFee ?? touristPlace.entryFee;
        touristPlace.visitingHours = visitingHours ?? touristPlace.visitingHours;
        touristPlace.bestSeason = bestSeason ?? touristPlace.bestSeason;

        // Update coordinates
        if (latitude !== undefined || longitude !== undefined) {
            touristPlace.location = {
                latitude: latitude !== undefined
                    ? Number(latitude)
                    : touristPlace.location?.latitude,

                longitude: longitude !== undefined
                    ? Number(longitude)
                    : touristPlace.location?.longitude
            };
        }

        // Store old images before replacing
        let oldImages = [];

        // Replace images only if new images are uploaded
        if (req.files && req.files.length > 0) {

            oldImages = [...touristPlace.images];

            touristPlace.images = req.files.map(file => ({
                url: file.path,
                filename: file.filename
            }));
        }

        // Save updated document
        const updatedPlace = await touristPlace.save();

        // Send response immediately
        res.status(200).json({
            success: true,
            message: "Tourist place updated successfully",
            data: updatedPlace
        });

        // Delete old Cloudinary images in the background
        if (oldImages.length > 0) {
            Promise.allSettled(
                oldImages.map(image =>
                    image.filename
                        ? cloudinary.uploader.destroy(image.filename)
                        : Promise.resolve()
                )
            ).then(results => {
                results.forEach((result, index) => {
                    if (result.status === "rejected") {
                        console.error(
                            `Failed to delete old image ${oldImages[index].filename}:`,
                            result.reason
                        );
                    }
                });
            });
        }

    } catch (error) {
        next(error);
    }
};
// Delete tourist place
module.exports.deleteTouristPlace = async (req, res) => {

    const { id } = req.params;

    const touristPlace = await TouristPlace.findById(id);

    if (!touristPlace) {
        return res.status(404).json({
            success: false,
            message: "Tourist place not found"
        });
    }

    // Delete images from Cloudinary
    for (const image of touristPlace.images) {
        if (image.filename) {
            await cloudinary.uploader.destroy(image.filename);
        }
    }

    // Delete tourist place from MongoDB
    await TouristPlace.findByIdAndDelete(id);

    res.status(200).json({
        success: true,
        message: "Tourist place deleted successfully"
    });
};