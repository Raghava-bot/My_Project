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


router.route("/:id")
.get(wrapAsync(controllerIndex.rendershowForm))
.patch(isLoggedIn,isOwner,upload.single('image'),wrapAsync(controllerIndex.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(controllerIndex.destroyListing));







//Edit route
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(controllerIndex.editLisiting));






module.exports = router;