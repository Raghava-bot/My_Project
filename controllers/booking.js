const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");

const getDateOnly = (date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate()
  );
};

// Create booking request
module.exports.createBooking = async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guests } = req.body;

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    // Prevent owners from booking their own listings
    if (listing.owner.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot book your own listing",
      });
    }

    const startDate = getDateOnly(checkIn);
    const endDate = getDateOnly(checkOut);
    const today = getDateOnly(new Date());

    if (startDate === null || endDate === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking dates",
      });
    }

    if (startDate < today) {
      return res.status(400).json({
        success: false,
        message: "Check-in date cannot be in the past",
      });
    }

    if (endDate <= startDate) {
      return res.status(400).json({
        success: false,
        message: "Check-out must be after check-in",
      });
    }

    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return res.status(400).json({
        success: false,
        message: "Guests must be at least 1",
      });
    }

    // Check for overlapping bookings
    const conflictingBooking = await Booking.findOne({
  listing: listingId,
  status: { $in: ["Pending", "Approved", "Confirmed"] },
  checkIn: { $lt: new Date(endDate) },
  checkOut: { $gt: new Date(startDate) },
});

console.log("Requested booking:", {
  checkIn: new Date(startDate),
  checkOut: new Date(endDate),
});

console.log("Conflicting booking:", conflictingBooking);

    if (conflictingBooking) {
      return res.status(409).json({
        success: false,
        message: "These dates are already requested or booked",
      });
    }

    const nights = (endDate - startDate) / (1000 * 60 * 60 * 24);

    const totalPrice = nights * listing.price;

    const booking = await Booking.create({
      listing: listingId,
      guest: req.user._id,
      checkIn: new Date(startDate),
      checkOut: new Date(endDate),
      guests: guestCount,
      nights,
      pricePerNight: listing.price,
      totalPrice,
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Booking request submitted successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create booking",
    });
  }
};


// Get bookings belonging to the logged-in guest
module.exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      guest: req.user._id,
    })
      .populate("listing")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch your bookings",
    });
  }
};


// Get booking requests for listings owned by the logged-in user
module.exports.getOwnerBookings = async (req, res) => {
  try {
    const listings = await Listing.find({
      owner: req.user._id,
    }).select("_id");

    const listingIds = listings.map((listing) => listing._id);

    const bookings = await Booking.find({
      listing: { $in: listingIds },
    })
      .populate("listing")
      .populate("guest", "username email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch owner bookings",
    });
  }
};


// Owner approves or rejects a booking
module.exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(req.params.id)
      .populate("listing");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.listing.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to manage this booking",
      });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be updated",
      });
    }

    if (status === "Approved") {
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: booking._id },
        listing: booking.listing._id,
        status: { $in: ["Approved", "Confirmed"] },
        checkIn: { $lt: booking.checkOut },
        checkOut: { $gt: booking.checkIn },
      });

      if (conflictingBooking) {
        return res.status(409).json({
          success: false,
          message: "These dates have already been approved or booked",
        });
      }
    }

    booking.status = status;
    await booking.save();

    res.json({
      success: true,
      message: `Booking ${status.toLowerCase()} successfully`,
      data: booking,
    });
  } catch (error) {
    console.error("Update booking error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update booking",
    });
  }
};


// Guest cancels their own pending or approved booking
module.exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.guest.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel this booking",
      });
    }

    if (!["Pending", "Approved"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "This booking cannot be cancelled",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to cancel booking",
    });
  }
};