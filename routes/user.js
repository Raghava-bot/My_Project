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


router.post("/login", (req, res, next) => {

    passport.authenticate("local", (err, user, info) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        req.logIn(user, (err) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Login failed"
                });
            }

            return controllerUser.userLogin(req, res);
        });

    })(req, res, next);

});

//Logout
router.get("/logout",controllerUser.logout);

console.log("getCurrentUser:", typeof controllerUser.getCurrentUser);

router.get("/api/current-user", controllerUser.getCurrentUser);

module.exports = router;