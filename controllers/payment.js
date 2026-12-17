const Razorpay = require("razorpay");
const crypto = require("crypto");

const Booking = require("../models/booking.js");
const Payment = require("../models/payment.js");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// CREATE RAZORPAY ORDER
module.exports.createOrder = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot pay for this booking",
      });
    }

    if (booking.status === "Confirmed") {
      return res.status(400).json({
        success: false,
        message: "Booking is already confirmed",
      });
    }

    if (booking.status !== "Approved") {
      return res.status(400).json({
        success: false,
        message: "Only approved bookings can be paid",
      });
    }

    // Reuse an existing unpaid order when possible.
    if (booking.razorpayOrderId) {
      const existingPayment = await Payment.findOne({
        razorpayOrderId: booking.razorpayOrderId,
        status: "Created",
      });

      if (existingPayment) {
        return res.status(200).json({
          success: true,
          data: {
            orderId: existingPayment.razorpayOrderId,
            amount: existingPayment.amount,
            currency: existingPayment.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
          },
        });
      }
    }

    // Razorpay accepts amount in paise.
    const amount = Math.round(booking.totalPrice * 100);

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: booking._id.toString(),
      notes: {
        bookingId: booking._id.toString(),
        guestId: req.user._id.toString(),
      },
    });

    const payment = await Payment.create({
      booking: booking._id,
      guest: req.user._id,
      amount,
      currency: "INR",
      razorpayOrderId: order.id,
      status: "Created",
    });

    booking.razorpayOrderId = order.id;
    booking.paymentStatus = "Created";

    await booking.save();

    return res.status(201).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    console.error("Create payment order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};


// VERIFY PAYMENT
module.exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details",
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    if (payment.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized payment verification",
      });
    }

    // Idempotency: don't process an already captured payment again.
    if (payment.status === "Captured") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
      });
    }

    const booking = await Booking.findById(payment.booking);

    if (!booking || booking.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Booking and payment order do not match",
      });
    }

    // Verify Razorpay signature using the server secret.
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature);

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Fetch payment details directly from Razorpay.
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.amount !== payment.amount ||
      razorpayPayment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match",
      });
    }

    // Only captured payments can confirm bookings.
    if (razorpayPayment.status !== "captured") {
      return res.status(400).json({
        success: false,
        message: "Payment has not been captured yet",
      });
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.status = "Captured";

    booking.paymentStatus = "Paid";
    booking.status = "Confirmed";

    await payment.save();
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: {
        bookingId: booking._id,
        bookingStatus: booking.status,
        paymentStatus: booking.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};
// RECORD FAILED PAYMENT
module.exports.recordFailedPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: "Missing payment failure details",
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      guest: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    // Do not overwrite a successful payment.
    if (payment.status === "Captured") {
      return res.status(400).json({
        success: false,
        message: "This payment is already successful",
      });
    }

    // Verify the failure directly with Razorpay.
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== "failed"
    ) {
      return res.status(400).json({
        success: false,
        message: "Unable to verify failed payment",
      });
    }

    const booking = await Booking.findById(payment.booking);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.status = "Failed";

    await payment.save();

    // Update only if this is still the booking's current order.
    if (
      booking.razorpayOrderId === razorpay_order_id &&
      booking.status === "Approved"
    ) {
      booking.paymentStatus = "Failed";
      await booking.save();
    }

    return res.status(200).json({
      success: true,
      message: "Failed payment recorded",
    });
  } catch (error) {
    console.error("Record failed payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to record failed payment",
    });
  }
};


// GET MY PAYMENT HISTORY
module.exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      guest: req.user._id,
    })
      .populate({
        path: "booking",
        populate: {
          path: "listing",
          select: "title location image",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payments",
    });
  }
};