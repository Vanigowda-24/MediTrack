const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { google } = require("googleapis");
const User = require("../models/User");

const router = express.Router();

// Google OAuth configuration
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

let oauthState = null;

// Google OAuth authorization
router.get("/google", (req, res) => {
  oauthState = crypto.randomBytes(32).toString("hex");

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    state: oauthState,
    scope: ["https://www.googleapis.com/auth/gmail.send"]
  });

  res.redirect(authUrl);
});

// Google OAuth callback
router.get("/google/callback", async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state || state !== oauthState) {
      return res.status(400).send("Invalid authorization request.");
    }

    oauthState = null;

    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      return res.status(400).send(
        "Refresh token not received. Please authorize again."
      );
    }

    // Temporary: copy this token into Render's
    // GOOGLE_REFRESH_TOKEN environment variable.
    // Never share it or commit it to GitHub.
    res.type("text/plain").send(
      "Copy the refresh token below into Render as GOOGLE_REFRESH_TOKEN:\n\n" +
      tokens.refresh_token
    );

  } catch (error) {
    console.error("Google OAuth error:", error.message);
    res.status(500).send("Google authorization failed.");
  }
});

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please enter all fields"
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.log("Register error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "medicine_tracker_secret",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.log("Login error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Forgot Password - Send OTP
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Please enter your email"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.json({
        message: "If your account exists, an OTP will be sent."
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const hashedOtp = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    user.resetOtp = hashedOtp;
    user.resetOtpExpiry = Date.now() + 5 * 60 * 1000;

    await user.save();

    try {
      if (!process.env.GOOGLE_REFRESH_TOKEN) {
        throw new Error("Google refresh token is missing.");
      }

      oauth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN
      });

      const gmail = google.gmail({
        version: "v1",
        auth: oauth2Client
      });

      const message = [
        "From: MediTrack <vanigowda281@gmail.com>",
        `To: ${user.email}`,
        "Subject: MediTrack Password Reset OTP",
        "Content-Type: text/plain; charset=utf-8",
        "",
        `Your MediTrack password reset OTP is ${otp}.`,
        "It expires in 5 minutes.",
        "Do not share this OTP with anyone."
      ].join("\r\n");

      const encodedMessage = Buffer
        .from(message)
        .toString("base64url");

      await gmail.users.messages.send({
        userId: "me",
        requestBody: {
          raw: encodedMessage
        }
      });

    } catch (emailError) {
      user.resetOtp = null;
      user.resetOtpExpiry = null;
      await user.save();

      console.log("Email sending error:", emailError.message);

      return res.status(500).json({
        message: "Unable to send OTP. Please try again later."
      });
    }

    res.json({
      message: "If your account exists, an OTP will be sent."
    });

  } catch (error) {
    console.log("Forgot password error:", error);
    res.status(500).json({
      message: "Something went wrong"
    });
  }
});

// Reset Password - Verify OTP
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Please enter all fields"
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: "Invalid OTP"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user || !user.resetOtp || !user.resetOtpExpiry) {
      return res.status(400).json({
        message: "Invalid or expired OTP"
      });
    }

    if (user.resetOtpExpiry.getTime() < Date.now()) {
      user.resetOtp = null;
      user.resetOtpExpiry = null;
      await user.save();

      return res.status(400).json({
        message: "OTP has expired. Please request a new OTP."
      });
    }

    const hashedOtp = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    if (hashedOtp !== user.resetOtp) {
      return res.status(400).json({
        message: "Invalid OTP"
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    user.resetOtp = null;
    user.resetOtpExpiry = null;

    await user.save();

    res.json({
      message: "Password reset successful. Please login."
    });

  } catch (error) {
    console.log("Reset password error:", error);
    res.status(500).json({
      message: "Something went wrong"
    });
  }
});

module.exports = router;