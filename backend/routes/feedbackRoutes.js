const express = require("express");
const router = express.Router();
const Feedback = require("../models/Feedback");

// Submit Feedback
router.post("/", async (req, res) => {
  try {
    const { name, npemail, feedback } = req.body;

    const newFeedback = new Feedback({
      name,
      npemail,
      feedback
    });

    await newFeedback.save();

    res.status(201).json({
      message: "Feedback submitted successfully!"
    });

  } catch (error) {
    console.error("Feedback Error:", error);

    res.status(500).json({
      message: "Failed to submit feedback",
      error: error.message
    });
  }
});

module.exports = router;