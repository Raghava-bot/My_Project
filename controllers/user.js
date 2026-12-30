const User = require("../models/user.js");

module.exports.signupForm = (req,res)=>{
    res.render("users/signup.ejs");
}

module.exports.newUser = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;

        const newUser = new User({ email, username });

        const registeredUser = await User.register(newUser, password);

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            res.status(201).json({
                success: true,
                message: "Registration successful",
                user: {
                    id: registeredUser._id,
                    username: registeredUser.username,
                    email: registeredUser.email
                }
            });
        });

    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};


module.exports.loginForm = (req,res)=>{
    res.render("users/login.ejs");
}

module.exports.userLogin = (req, res) => {
    res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
            id: req.user._id,
            username: req.user.username,
            email: req.user.email
        }
    });
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    });
};
// Get the current logged-in user
// Get the current logged-in user
module.exports.getCurrentUser = (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            success: false,
            message: "User not logged in"
        });
    }

    res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            username: req.user.username,
            email: req.user.email,
            role: req.user.role
        }
    });
};
console.log("Controller file:", __filename);
console.log("Exported functions:", Object.keys(module.exports));