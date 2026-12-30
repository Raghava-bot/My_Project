const Listing = require("./models/listing");
const Review = require("./models/review")
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            success: false,
            message: "Please login to continue"
        });
    }

    next();
};

module.exports.saveRedirectUrl = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner = async (req, res, next) => {

    let { id } = req.params;

    let listing = await Listing.findById(id);

    if (!listing) {
        return res.status(404).json({
            success: false,
            message: "Listing not found"
        });
    }

    if (!listing.owner.equals(req.user._id)) {
        return res.status(403).json({
            success: false,
            message: "You don't have permission to edit/delete this listing"
        });
    }

    next();
};

module.exports.isReviewOwner = async (req, res, next) => {
    const { reviewId } = req.params;

    const review = await Review.findById(reviewId);

    if (!review) {
        return res.status(404).json({
            success: false,
            message: "Review not found"
        });
    }

    if (!review.author.equals(req.user._id)) {
        return res.status(403).json({
            success: false,
            message: "You don't have permission to delete this review"
        });
    }

    next();
};
module.exports.isAdmin = (req, res, next) => {

    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin privileges required."
        });
    }

    next();
};