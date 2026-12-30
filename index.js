if(process.env.NODE_ENV != "production"){
require("dotenv").config();
}
//console.log(process.env.SECRET);

const express = require("express");
const app = express();
const cors = require("cors");

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema} = require("./schema.js");
const review = require("./models/review.js");
const session = require("express-session");
const {MongoStore} = require('connect-mongo');
//console.log(MongoStore);
const flash = require("connect-flash");
const passport =  require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");



const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const bookingRouter = require("./routes/booking.js");
const paymentRouter = require("./routes/payment.js");
const touristPlaceRouter = require("./routes/touristPlace.js");
const aiRouter = require("./routes/ai.js");

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(methodOverride('_method'));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

//let URL = 'mongodb://127.0.0.1:27017/LandLust';
// const session = require("express-session");
// const mongoose = require("mongoose");
// const MongoStore = require("connect-mongo");

 const dbUrl = process.env.ATLASDB_URL;

// async function main() {
//   await mongoose.connect(dbUrl);
// }
// main()
//   .then(() => {
//     console.log("connected successfully");
//   })
//   .catch((err) => {
//     console.log(err);
//   });

// Use `new MongoStore(...)` in v6
const store = new MongoStore({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600, // time in seconds
});

store.on("error", () => {
  console.log("error in mongo session store");
});

const sessionoptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 3,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
  },
}

//app.use(session(sessionoptions));

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1)
}

app.use(session(sessionoptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})



const port = process.env.PORT || 3000;
// app.get("/",(req,res)=>{
//     console.log("connected");
//     res.send("this is root");
// });

// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email : "student@gmail.com",
//         username : "delta-student",
//     });
//      let registereduser =  await User.register(fakeUser,"helloworld");
//     res.send(registereduser);
// })

// app.get("/testListing",async(req,res)=>{
//     let sampleListing = new Listing({
//         title : "My new Villa",
//         description : "By the beach",
//         price : 1200,
//         location : "Goa",
//         country : "India",
//     })

//     await sampleListing.save();
//     console.log("suceesful");
//     res.send("connected to the root");
    
// })
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Stayora backend is running"
  });
});
console.log({
    listingsRouter: typeof listingsRouter,
    reviewsRouter: typeof reviewsRouter,
    bookingRouter: typeof bookingRouter,
    paymentRouter: typeof paymentRouter,
    touristPlaceRouter: typeof touristPlaceRouter,
    aiRouter: typeof aiRouter,
    userRouter: typeof userRouter
});

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/bookings", bookingRouter);
app.use("/payments", paymentRouter);
app.use("/tourist-places", touristPlaceRouter);
app.use("/ai", aiRouter);
app.use("/",userRouter);

// Catch-all route using regex group
app.all(/.*/, (req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
  const { status = 500, message = "Something went wrong" } = err

  const wantsJson = req.get("Accept")?.includes("application/json")

  if (wantsJson) {
    return res.status(status).json({
      success: false,
      message: message
    })
  }

  res.status(status).render("./listings/error.ejs", { err })
})
//const dUrl = process.env.ATLASDB_URL;

async function startServer() {
    try {
        await mongoose.connect(process.env.ATLASDB_URL);

        console.log("Connected to MongoDB");

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (err) {
        console.error("Database connection failed:", err);
        process.exit(1);
    }
}

startServer();