const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },

    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    checkIn: {
      type: Date,
      required: true,
    },

    checkOut: {
      type: Date,
      required: true,
    },

    guests: {
      type: Number,
      required: true,
      min: 1,
    },

    nights: {
      type: Number,
      required: true,
    },

    pricePerNight: {
      type: Number,
      required: true,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Cancelled", "Confirmed"],
      default: "Pending",
    },
    razorpayOrderId: {
  type: String,
  default: null,
},

paymentStatus: {
  type: String,
  enum: ["Not Started", "Created", "Paid", "Failed"],
  default: "Not Started",
},
  },
  { timestamps: true }
  
);

module.exports = mongoose.model("Booking", bookingSchema);