const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");
const controllerUser = require("../controllers/user.js");


router.route("/signup")
.get(controllerUser.signupForm)
.post(wrapAsync(controllerUser.newUser));

router.route("/login")
.get(controllerUser.loginForm)
.post(saveRedirectUrl,
    passport.authenticate("local",{
    failureRedirect : "/login",
    failureFlash : true,
}),controllerUser.userLogin);

//Logout
router.get("/logout",controllerUser.logout);



module.exports = router;