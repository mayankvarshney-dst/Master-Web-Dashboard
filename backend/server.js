require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const pool = require("./config/db");
const SuperAdmin = require("./models/SuperAdmin");
const authRoutes = require("./routes/authRoutes");

const app = express();

const requiredEnv = [
  "DATABASE_URL",
  "SUPER_ADMIN_MOBILE",
  "JWT_SECRET",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

function normalizeMobile(value) {
  let mobile = String(value).replace(/\D/g, "");

  if (mobile.length === 10) {
    mobile = "91" + mobile;
  } else if (mobile.length === 11 && mobile.startsWith("0")) {
    mobile = "91" + mobile.slice(1);
  }

  if (!/^[1-9]\d{9,14}$/.test(mobile)) {
    throw new Error("Invalid SUPER_ADMIN_MOBILE");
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

// Server Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Master Admin Dashboard Backend is now in running state!",
    database: "PostgreSQL",
  });
});

// Authentication APIs
app.use("/api/auth", authRoutes);

// Start server
async function startServer() {
  try {
    // Verify PostgreSQL connection
    await pool.query("SELECT NOW()");

    console.log("Connected to PostgreSQL Successfully");

    // Create super-admin table
    await SuperAdmin.createTable();

    console.log("Super Admin table initialized");

    // Register initial super admin
    const mobile = normalizeMobile(
      process.env.SUPER_ADMIN_MOBILE
    );

    const admin = await SuperAdmin.createSuperAdmin(mobile);

    if (!admin) {
      throw new Error(
        "Configured super admin is inactive. Reactivate it manually."
      );
    }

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