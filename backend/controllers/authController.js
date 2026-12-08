
const jwt = require("jsonwebtoken");
const SuperAdmin = require("../models/SuperAdmin");
const { sendOTP, verifyOTP } = require("../utils/msg91");

// Normalize Indian mobile numbers.
// The database stores numbers with country code.
function normalizeMobile(value) {
  let mobile = String(value || "").replace(/\D/g, "");

  if (mobile.length === 10) {
    mobile = "91" + mobile;
  } else if (mobile.length === 11 && mobile.startsWith("0")) {
    mobile = "91" + mobile.slice(1);
  }

  if (!/^[1-9]\d{9,14}$/.test(mobile)) {
    return null;
  }

  return mobile;
}

function setSession(res, admin) {
  const token = jwt.sign(
    {
      id: admin._id.toString(),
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

// SEND OTP
exports.sendOTP = async (req, res) => {
  try {
    const mobile = normalizeMobile(req.body.mobile);

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid mobile number",
      });
    }

    const admin = await SuperAdmin.findOne({
      mobile,
      isActive: true,
    });

    if (!admin) {
      return res.status(403).json({
        success: false,
        message: "This number is not authorized",
      });
    }

    const result = await sendOTP(mobile);

    if (result?.type !== "success") {
      console.error("MSG91 send OTP rejected:", result);

      return res.status(502).json({
        success: false,
        message: "Unable to send OTP. Please try again.",
      });
    }

    return res.status(200).json({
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
      message: "OTP service temporarily unavailable",
    });
  }
};

// VERIFY OTP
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

    const admin = await SuperAdmin.findOne({
      mobile,
      isActive: true,
    });

    if (!admin) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    const result = await verifyOTP(mobile, otp);

    // MSG91 can return HTTP 200 even for invalid OTP.
    if (result?.type !== "success") {
      return res.status(401).json({
        success: false,
        message: result?.message || "Invalid or expired OTP",
      });
    }

    setSession(res, admin);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      admin: {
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
      message: "OTP verification service unavailable",
    });
  }
};

// CURRENT ADMIN
exports.getMe = async (req, res) => {
  try {
    const admin = await SuperAdmin.findOne({
      _id: req.admin.id,
      isActive: true,
    }).select("mobile role");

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
    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin",
    });
  }
};

// LOGOUT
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
