const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/payment.js");
const { isLoggedIn } = require("../middleware.js");

router.post(
  "/create-order/:bookingId",
  isLoggedIn,
  paymentController.createOrder
);

router.post(
  "/verify",
  isLoggedIn,
  paymentController.verifyPayment
);

router.get(
  "/my",
  isLoggedIn,
  paymentController.getMyPayments
);
router.post(
  "/failed",
  isLoggedIn,
  paymentController.recordFailedPayment
);

module.exports = router;