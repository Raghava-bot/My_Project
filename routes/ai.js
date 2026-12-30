const express = require("express");
const router = express.Router();

const { isLoggedIn } = require("../middleware.js");
const { chatWithAI } = require("../controllers/aiController.js");

router.post("/chat", isLoggedIn, chatWithAI);

module.exports = router;