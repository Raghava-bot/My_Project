const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExpressError.js");


module.exports.Index = async(req,res)=>{
    let allListings = await Listing.find({});
    //console.log(allListings);
    res.render("listings/index.ejs",{allListings});
}
//React API for the fetching all Listings and count
module.exports.getAllListings = async (req, res) => {
    const allListings = await Listing.find({});
    res.status(200).json({
        success: true,
        count: allListings.length,
        data: allListings
    });
};
//React API for the fetching a single Listing by ID
module.exports.getListingById = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate("owner")
        .populate({
            path: "review",
            populate: {
                path: "author"
            }
        });

    if (!listing) {
        return res.status(404).json({
            success: false,
            message: "Listing not found"
        });
    }

    res.status(200).json({
        success: true,
        data: listing
    });
};

module.exports.newListingForm = (req,res)=>{
    //res.send("hello");
    res.render("listings/new.ejs");
}

module.exports.rendershowForm = async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById((id)).populate({path : "review",populate : {path :"author"},}).populate("owner");
    //console.log(listing);
    if(!listing){
      req.flash("error"," Listing you requested dose not exist"); 
       return res.redirect("/listings");
    }
    //console.log(listing);

    res.render("listings/show.ejs" ,{ data : listing});
}

module.exports.createNewListing = async(req,res,next)=>{
    let {title, description, price, location, country, category} = req.body;
     //console.log(req.body);
    // let result = listingSchema.validate(req.body);
    // if(result.error){
    //     throw new ExpressError(400,result.err);
    // }
    if (!req.file) {
    return res.status(400).json({
        success: false,
        message: "Please upload an image"
    });
}
    //console.log(url,"...",filename);
     if (!title || !description  || !price || !location || !country || !category) {
        return next(new ExpressError(400, "All fields are required to create a listing"));
    }
     //console.log(req.body);
    let newListing = await new Listing({
        title : title,
       description : description,
       image : {
        url : req.file.path,
        filename : req.file.filename
    },
       price : price,
       location : location,
      country : country,
      category : category
    });
    newListing.owner = req.user.id;
   const savedListing = await newListing.save();

res.status(201).json({
    success: true,
    message: "New listing created successfully",
    data: savedListing
});
    }

    module.exports.editLisiting = async(req,res)=>{
        let { id } = req.params;
    
       let editListing = await Listing.findById((id));
       if(!editListing){
          req.flash("error"," Listing you requested dose not exist"); 
           return res.redirect("/listings");
        }
    
    
        res.render("listings/edit.ejs",{editListing});
    }

    module.exports.updateListing = async(req,res,next)=>{
    let {id} =req.params;
    
     let {title,description,price,location,country} = req.body;
      if (!title || !description  || !price || !location || !country) {
         return next(new ExpressError(400, "All fields are required to create a listing"));
     }
    let listing = await Listing.findByIdAndUpdate((id),{
        title : title,
       description : description,
       price : price,
       location : location,
      country : country,
    },{new : true})
    if(typeof req.file !== "undefined"){
      let url = req.file.path;
      let filename = req.file.filename;
      listing.image = {url , filename};
      await listing.save();
    }
    

    res.status(200).json({
  success: true,
  message: "Listing updated successfully",
  data: listing
});
}

module.exports.destroyListing = async(req,res)=>{
    let { id} = req.params;
    await Listing.findByIdAndDelete((id),{new:true})
    .then(res=>{
        console.log(res);
    });
    res.status(200).json({
  success: true,
  message: "Listing deleted successfully"
});
}
// GET LISTINGS CREATED BY LOGGED-IN OWNER
module.exports.getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      owner: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      data: listings
    });

  } catch (error) {
    console.error("Get my listings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your listings"
    });
  }
};