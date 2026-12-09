const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/SuperAdmin");
const { sendOTP, verifyOTP } = require("../utils/msg91");

function normalizeMobile(value) {
  let mobile = String(value || "").replace(/\D/g, "");

  if (mobile.length === 10) {
    mobile = "91" + mobile;
  } else if (mobile.length === 11 && mobile.startsWith("0")) {
    mobile = "91" + mobile.slice(1);
  }

  return /^[1-9]\d{9,14}$/.test(mobile)
    ? mobile
    : null;
}

function setSession(res, admin) {
  const token = jwt.sign(
    {
      id: admin.id,
      role: "super_admin",
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.cookie("master_admin_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
}

exports.sendOTP = async (req, res) => {
  try {
    const mobile = normalizeMobile(req.body.mobile);

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid mobile number",
      });
    }

    const admin = await SuperAdmin.findActiveByMobile(mobile);

    if (!admin) {
      return res.status(403).json({
        success: false,
        message: "This number is not authorized",
      });
    }

    const result = await sendOTP(mobile);

    if (result?.type !== "success") {
      return res.status(502).json({
        success: false,
        message: "Unable to send OTP",
      });
    }

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error(
      "Send OTP error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "OTP service unavailable",
    });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const mobile = normalizeMobile(req.body.mobile);
    const otp = String(req.body.otp || "").trim();

    if (!mobile || !/^\d{4,9}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number or OTP",
      });
    }

    const admin = await SuperAdmin.findActiveByMobile(mobile);

    if (!admin) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    const result = await verifyOTP(mobile, otp);

    if (result?.type !== "success") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    setSession(res, admin);

    return res.json({
      success: true,
      message: "Login successful",
      admin: {
        id: admin.id,
        mobile: admin.mobile,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error(
      "Verify OTP error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const admin = await SuperAdmin.findById(req.admin.id);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin account unavailable",
      });
    }

    return res.json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Get admin error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin",
    });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("master_admin_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.json({
    success: true,
    message: "Logged out successfully",
  });
};
