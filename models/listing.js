const mongoose = require("mongoose");
const Review = require("./review.js");
const User = require("./user.js");
const listingSchema = new mongoose.Schema({
    title:{
        type : String,
        required : true, 
    },
    description : {
        type : String,
       
    },
    image: {
    url : String,
    filename : String,
},
    price : {
       type : Number,
       required : true,
    },
    location : {
        type : String,
    },
    country : {
        type : String,
    },
    category: {
    type: String,
    enum: [
        "Beach",
        "Mountains",
        "Castles",
        "Amazing Pools",
        "Camping",
        "Farms",
        "Arctic",
        "Domes"
    ],
},
    review : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Review",
        }
    ],
    owner : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
    },

}, { timestamps: true });

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing && listing.reviews && listing.reviews.length > 0) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing",listingSchema);

module.exports = Listing;