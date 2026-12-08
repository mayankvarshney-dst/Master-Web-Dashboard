require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const SuperAdmin = require("./models/SuperAdmin");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Check required environment variables
const requiredEnv = [
  "MONGODB_URI",
  "MSG91_AUTH_KEY",
  "MSG91_TEMPLATE_ID",
  "SUPER_ADMIN_MOBILE",
  "JWT_SECRET",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

// Normalize the bootstrap admin number
function normalizeMobile(value) {
  let mobile = String(value).replace(/\D/g, "");

  if (mobile.length === 10) {
    mobile = "91" + mobile;
  } else if (mobile.length === 11 && mobile.startsWith("0")) {
    mobile = "91" + mobile.slice(1);
  }

  if (!/^[1-9]\d{9,14}$/.test(mobile)) {
    throw new Error("Invalid SUPER_ADMIN_MOBILE format");
  }

  return mobile;
}

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Master Admin Dashboard Backend is running successfully!",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Start server after database connection
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB Successfully");

    // Bootstrap the first authorized super admin.
    // Existing records are not overwritten.
    const mobile = normalizeMobile(
      process.env.SUPER_ADMIN_MOBILE
    );

    await SuperAdmin.updateOne(
      { mobile },
      {
        $setOnInsert: {
          mobile,
          role: "super_admin",
          isActive: true,
        },
      },
      { upsert: true }
    );

    console.log("Super Admin initialized successfully");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
