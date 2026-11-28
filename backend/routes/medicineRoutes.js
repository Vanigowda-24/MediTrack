const express = require("express");
const Medicine = require("../models/Medicine");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all medicine routes
router.use(authMiddleware);

// Add a new medicine
router.post("/", async (req, res) => {
    try {
        console.log("Received medicine data:", req.body);

        const medicine = new Medicine({
            ...req.body,
            userId: req.user.id
        });

        const savedMedicine = await medicine.save();

        res.status(201).json(savedMedicine);
    } catch (error) {
        console.log("Medicine save error:", error);
        res.status(500).json({ message: error.message });
    }
});

// Get only medicines belonging to the logged-in user
router.get("/", async (req, res) => {
    try {
        console.log("MEDICINE GET ROUTE REACHED");
        const medicines = await Medicine.find({
            userId: req.user.id
        });
        console.log("MEDICINE USER ID:", req.user.id);

        res.json(medicines);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update only the logged-in user's medicine
router.put("/:id", async (req, res) => {
    try {
        const { userId, ...updateData } = req.body;

        const updatedMedicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            updateData,
            { new: true }
        );

        if (!updatedMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json(updatedMedicine);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete only the logged-in user's medicine
router.delete("/:id", async (req, res) => {
    try {
        const deletedMedicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!deletedMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;