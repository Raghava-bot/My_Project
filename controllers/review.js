const review = require("../models/review.js");
const Listing = require("../models/listing.js");


module.exports.createNewReview = async (req, res) => {
    const { id } = req.params;
    const { comment, rating } = req.body;

    const listing = await Listing.findById(id);

    if (!listing) {
        return res.status(404).json({
            success: false,
            message: "Listing not found"
        });
    }

    const newReview = new review({
        comment,
        rating,
        author: req.user._id
    });

    listing.review.push(newReview);

    await newReview.save();
    await listing.save();
    await newReview.populate("author", "username");

    res.status(201).json({
        success: true,
        message: "Review added successfully",
        data: newReview
    });
};

module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        return res.status(404).json({
            success: false,
            message: "Listing not found"
        });
    }

    await Listing.findByIdAndUpdate(id, {
        $pull: { review: reviewId }
    });

    await review.findByIdAndDelete(reviewId);

    res.status(200).json({
        success: true,
        message: "Review deleted successfully"
    });
};