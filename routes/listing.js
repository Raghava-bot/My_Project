const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {listingSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedIn,isOwner} = require("../middleware.js");
const controllerIndex = require("../controllers/listing.js");
const multer = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({storage});


router.route("/")
.get(wrapAsync(controllerIndex.Index))
.post(isLoggedIn,upload.single('image'),wrapAsync(controllerIndex.createNewListing));

// New route
router.get("/new",isLoggedIn,controllerIndex.newListingForm);

router.get("/my-listings", isLoggedIn, controllerIndex.getMyListings);
router.route("/:id")
.get(wrapAsync(controllerIndex.rendershowForm))
.patch(isLoggedIn,isOwner,upload.single('image'),wrapAsync(controllerIndex.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(controllerIndex.destroyListing));







//Edit route
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(controllerIndex.editLisiting));



//API call from the Frontend for all listings
router.get("/api/all", wrapAsync(controllerIndex.getAllListings));
//API call from the Frontend for a single listing
router.get("/api/:id", wrapAsync(controllerIndex.getListingById));
module.exports = router;