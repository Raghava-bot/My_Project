const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/booking.js");
const { isLoggedIn } = require("../middleware.js");

router.post("/", isLoggedIn, bookingController.createBooking);

router.get("/my", isLoggedIn, bookingController.getMyBookings);

router.get("/owner", isLoggedIn, bookingController.getOwnerBookings);

router.patch("/:id/status", isLoggedIn, bookingController.updateBookingStatus);

router.patch("/:id/cancel", isLoggedIn, bookingController.cancelBooking);

module.exports = router;