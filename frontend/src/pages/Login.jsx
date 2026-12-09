import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

function ShieldIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const otpInputRef = useRef(null);

  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("login");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [countdown, setCountdown] = useState(30);

  // OTP countdown
  useEffect(() => {
    if (step !== "otp" || countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [step, countdown]);

  // Send OTP
  const sendOTP = async (isResend = false) => {
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      await authService.sendOTP(mobile);

      setOtp("");
      setCountdown(30);

      if (isResend) {
        setSuccess("A new OTP has been sent successfully.");
      } else {
        setStep("otp");
        setSuccess("OTP sent successfully.");
      }

      setTimeout(() => {
        otpInputRef.current?.focus();
      }, 100);

    } catch (err) {
      setError(err.message || "Unable to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Mobile number submission
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    await sendOTP(false);
  };

  // OTP verification
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await authService.verifyOTP(mobile, otp);

      setSuccess("Authentication successful!");

      // Navigate after successful authentication
      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Change mobile number
  const changeNumber = () => {
    setStep("login");
    setOtp("");
    setError("");
    setSuccess("");
    setCountdown(30);
  };

  return (
    <div className="min-h-screen bg-[#F3F6FC] flex items-center justify-center p-4">

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">

        {/* LEFT BRANDING PANEL */}
        <div className="relative bg-[#101B36] text-white p-8 md:p-12 flex flex-col justify-between min-h-[570px] overflow-hidden">

          <div className="absolute w-72 h-72 bg-blue-600/20 rounded-full blur-3xl -top-24 -right-24" />

          <div className="relative z-10">

            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-xl">
                <ShieldIcon size={27} />
              </div>

              <div>
                <h2 className="font-bold tracking-wide text-lg">
                  MASTER ADMIN
                </h2>

                <p className="text-blue-200 text-[10px] tracking-[2px]">
                  MANAGEMENT SYSTEM
                </p>
              </div>
            </div>

            <div className="mt-20">

              <p className="text-blue-300 font-semibold text-sm uppercase tracking-widest">
                {step === "login"
                  ? "Centralized Control"
                  : "Secure Authentication"}
              </p>

              <h1 className="text-4xl md:text-5xl font-bold leading-tight mt-4">
                {step === "login"
                  ? "One Dashboard."
                  : "Secure Access."}

                <span className="block text-blue-400 mt-2">
                  {step === "login"
                    ? "Complete Control."
                    : "Verified Identity."}
                </span>
              </h1>

              <p className="text-gray-300 mt-6 leading-7 text-sm md:text-base">
                {step === "login"
                  ? "Manage, monitor and control all your web applications from one secure administration platform."
                  : "Verify your registered mobile number to securely access your centralized administration platform."}
              </p>

            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-3 mt-12">
            {[
              ["01", "Centralized"],
              ["02", "Connected"],
              ["03", "Secure"],
            ].map(([number, label]) => (
              <div
                key={number}
                className="border border-white/10 bg-white/5 rounded-xl p-3"
              >
                <p className="text-blue-400 text-xs font-bold">
                  {number}
                </p>

                <p className="text-xs mt-2 text-gray-200">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <p className="relative z-10 text-gray-500 text-xs mt-8">
            © {new Date().getFullYear()} Master Admin Dashboard.
            All rights reserved.
          </p>
        </div>

        {/* RIGHT AUTHENTICATION PANEL */}
        <div className="p-8 md:p-12 flex flex-col justify-center">

          {/* LOGIN FORM */}
          {step === "login" && (
            <>
              <div className="mb-9">

                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-full text-xs font-semibold">
                  <ShieldIcon size={15} />
                  SUPER ADMIN ACCESS
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mt-6">
                  Welcome back!
                </h2>

                <p className="text-gray-500 mt-3 text-sm leading-6">
                  Enter your authorized mobile number to receive a secure OTP.
                </p>
              </div>

              <form onSubmit={handleLogin}>

                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Mobile Number
                </label>

                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">

                  <div className="px-4 py-4 bg-gray-50 border-r border-gray-200 font-semibold text-gray-700 text-sm">
                    +91
                  </div>

                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(
                        e.target.value.replace(/\D/g, "").slice(0, 10)
                      );
                      setError("");
                    }}
                    placeholder="Enter 10-digit number"
                    maxLength={10}
                    autoComplete="tel-national"
                    className="w-full px-4 py-4 outline-none"
                    required
                  />
                </div>

                <p className="text-xs text-gray-400 mt-2">
                  Only registered super admin numbers are allowed.
                </p>

                {error && (
                  <p role="alert" className="mt-4 text-red-600 text-sm bg-red-50 p-3 rounded-xl">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-7 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-4 rounded-xl transition"
                >
                  {loading ? "Sending OTP..." : "Send OTP →"}
                </button>

              </form>
            </>
          )}

          {/* OTP FORM */}
          {step === "otp" && (
            <>
              <div className="mb-8">

                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-full text-xs font-semibold">
                  <ShieldIcon size={15} />
                  OTP VERIFICATION
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mt-6">
                  Verify your identity
                </h2>

                <p className="text-gray-500 mt-3 text-sm leading-6">
                  We've sent a one-time password to your registered mobile number.
                </p>

                <div className="mt-5 flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">
                    +91 {mobile}
                  </span>

                  <button
                    type="button"
                    onClick={changeNumber}
                    className="text-blue-600 text-xs font-semibold hover:underline"
                  >
                    Change
                  </button>
                </div>
              </div>

              <form onSubmit={handleVerifyOTP}>

                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Enter 6-digit OTP
                </label>

                <input
                  ref={otpInputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => {
                    setOtp(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    );
                    setError("");
                  }}
                  placeholder="------"
                  maxLength={6}
                  className="w-full border border-gray-200 rounded-xl px-4 py-5 text-center text-3xl font-bold tracking-[0.65em] text-gray-800 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                  required
                />

                {error && (
                  <p role="alert" className="mt-4 text-red-600 text-sm bg-red-50 p-3 rounded-xl">
                    {error}
                  </p>
                )}

                {success && (
                  <p role="status" className="mt-4 text-green-700 text-sm bg-green-50 p-3 rounded-xl">
                    {success}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full mt-7 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-4 rounded-xl transition"
                >
                  {loading ? "Verifying..." : "Verify & Continue →"}
                </button>
              </form>

              <div className="mt-6 text-center">

                {countdown > 0 ? (
                  <p className="text-sm text-gray-500">
                    Resend OTP in{" "}
                    <span className="font-semibold text-blue-600">
                      {countdown}s
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => sendOTP(true)}
                    disabled={loading}
                    className="text-blue-600 font-semibold text-sm hover:underline disabled:opacity-50"
                  >
                    {loading ? "Sending..." : "Resend OTP"}
                  </button>
                )}

              </div>
            </>
          )}

          {/* FOOTER */}
          <div className="mt-9 pt-6 border-t border-gray-100">

            <div className="flex items-center justify-center gap-2 text-gray-400">
              <ShieldIcon size={15} />

              <span className="text-xs">
                Secure authentication powered by MSG91
              </span>
            </div>

            <p className="text-center text-xs text-gray-400 mt-4">
              Authorized access only
            </p>

          </div>

        </div>
      </div>
    </div>
  );
}