const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");
const controller = require("../controllers/touristPlace.js");
const { isLoggedIn, isAdmin } = require("../middleware.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");

const upload = multer({ storage });

// Fetch all tourist places
router.get("/api/all", wrapAsync(controller.getAllTouristPlaces));

// Fetch a single tourist place
router.get("/api/:id", wrapAsync(controller.getTouristPlaceById));
router.post(
    "/",
    isLoggedIn,
    isAdmin,
    upload.array("images", 5),
    wrapAsync(controller.createTouristPlace)
);
router.patch(
    "/:id",
    isLoggedIn,
    isAdmin,
    upload.array("images", 5),
    wrapAsync(controller.updateTouristPlace)
);

router.delete(
    "/:id",
    isLoggedIn,
    isAdmin,
    wrapAsync(controller.deleteTouristPlace)
);
module.exports = router;