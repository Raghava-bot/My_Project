const express = require("express");
const router = express.Router({mergeParams : true});
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema} = require("../schema.js");
const review = require("../models/review.js");
const Listing = require("../models/listing.js");
const {isLoggedIn,isReviewOwner} = require("../middleware.js"); 
const controllerReview = require("../controllers/review.js");

//Reviews 
//Post route
router.post("/", isLoggedIn, wrapAsync(controllerReview.createNewReview));

//Delete route
router.delete("/:reviewId",isLoggedIn,isReviewOwner,wrapAsync(controllerReview.destroyReview));

module.exports = router;