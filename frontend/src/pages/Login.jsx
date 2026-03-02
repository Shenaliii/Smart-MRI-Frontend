//pages/Login.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Brain, Eye, EyeOff, Lock, Mail, AlertCircle, Shield, Smartphone, Tablet, Monitor } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login, user, loading } = useAuth();

  // Import brain image
  const getImageUrl = () => {
    return new URL("../assets/brain3D.png", import.meta.url).href;
  };

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        window.location.href = "/admin/dashboard";
      } else if (user.role === "doctor") {
        window.location.href = "/doctor/dashboard";
      }
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Basic validation
    if (!email || !password) {
      setError("Please enter both email and password");
      setIsLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      await login(email, password);
      // Redirect happens in AuthContext after successful login
    } catch (error) {
      console.error("Login failed:", error);
      setError(error.message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050726]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#FFEB3B] mx-auto mb-4"></div>
          <p className="text-[#CBD5E1] text-sm">Authenticating...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050726] overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#0D1B3D]/90 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-[#FFEB3B]" />
              <div>
                <h1 className="text-lg font-bold text-white">SmartMRI</h1>
                <p className="text-xs text-[#CBD5E1]/70">Brain Analyzing and Report Generating Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#4ADE80] rounded-full animate-pulse"></div>
              <span className="text-xs text-white">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="min-h-screen flex flex-col lg:flex-row">
        {/* Left Panel - Login Form */}
        <div className="flex-1 flex flex-col justify-center px-4 py-16 sm:px-6 md:px-8 lg:px-12 xl:px-16 lg:py-0">
          {/* Mobile spacing adjustment */}
          <div className="pt-12 lg:pt-0">
            <div className="mx-auto w-full max-w-md">
              {/* Header Section - Responsive */}
              <div className="mb-6 sm:mb-8">
                {/* Logo - Hidden on mobile (shown in header) */}
                <div className="hidden lg:flex items-center justify-start gap-3 mb-6">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] rounded-xl blur opacity-25"></div>
                    <div className="relative bg-[#0D1B3D] p-2.5 rounded-lg border border-white/10">
                      <Brain className="w-8 h-8 text-[#FFEB3B]" />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-[#CBD5E1] bg-clip-text text-transparent">
                      SmartMRI
                    </h1>
                    <p className="text-sm text-[#CBD5E1]/80 font-medium">Brain Analyzing and Report Generating Platform</p>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white text-center lg:text-left mt-10">
                    Welcome Back
                  </h2>
                  <p className="text-sm sm:text-base text-[#CBD5E1]/70 text-center lg:text-left">
                    Sign in to access the AI Brain MRI Analysis Dashboard
                  </p>
                </div>
              </div>

              {/* Form Container - Responsive */}
              <div className="bg-[#0D1B3D]/60 backdrop-blur-lg rounded-xl sm:rounded-2xl border border-white/10 shadow-xl sm:shadow-2xl p-4 sm:p-6 md:p-8">
                {/* Security Badge - Responsive */}
                {/* <div className="flex items-center justify-center gap-2 mb-4 sm:mb-6 p-2 sm:p-3 bg-[#1F3C88]/30 rounded-lg border border-white/5">
                  <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-[#2DD4BF]" />
                  <span className="text-xs sm:text-sm text-[#CBD5E1] font-medium">Secure Login • HIPAA Compliant</span>
                </div> */}

                {/* Error Message - Responsive */}
                {error && (
                  <div className="mb-4 sm:mb-6 p-2 sm:p-3 bg-[#F3B6C6]/10 border border-[#F3B6C6]/30 rounded-lg">
                    <div className="flex items-start gap-2 text-[#F3B6C6]">
                      <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 flex-shrink-0" />
                      <span className="text-xs sm:text-sm">{error}</span>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  {/* Email Field - Responsive */}
                  <div className="space-y-1 sm:space-y-2">
                    <label className="block text-sm font-medium text-[#CBD5E1]">
                      Email Address
                    </label>
                    <div className="relative group">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-[#2DD4BF] group-focus-within:text-[#FFEB3B] transition-colors" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        className="w-full pl-10 sm:pl-11 pr-3 sm:pr-4 py-3 sm:py-3.5 bg-white/5 border border-white/15 rounded-lg sm:rounded-xl text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 sm:focus:ring-2 focus:ring-[#FFEB3B]/50 focus:border-transparent transition-all duration-200 hover:border-white/25"
                        placeholder="doctor@hospital.com"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {/* Password Field - Responsive */}
                  <div className="space-y-1 sm:space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-[#CBD5E1]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-xs text-[#2DD4BF] hover:text-[#FFEB3B] transition-colors"
                        disabled={isLoading}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <div className="relative group">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-[#2DD4BF] group-focus-within:text-[#FFEB3B] transition-colors" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        className="w-full pl-10 sm:pl-11 pr-10 sm:pr-11 py-3 sm:py-3.5 bg-white/5 border border-white/15 rounded-lg sm:rounded-xl text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 sm:focus:ring-2 focus:ring-[#FFEB3B]/50 focus:border-transparent transition-all duration-200 hover:border-white/25"
                        placeholder="Enter your password"
                        required
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#CBD5E1] hover:text-white transition-colors p-1"
                        disabled={isLoading}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                        ) : (
                          <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Login Button - Responsive */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 sm:py-4 px-4 sm:px-6 bg-gradient-to-r from-[#FFEB3B] via-[#FFD700] to-[#FFEB3B] hover:from-[#FFD700] hover:via-[#FFEB3B] hover:to-[#FFD700] text-[#050726] text-sm font-bold rounded-lg sm:rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#FFEB3B]/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 sm:gap-2.5 group"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-[#050726]/30 border-t-[#050726] rounded-full animate-spin"></div>
                        <span className="text-sm">Signing In...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:scale-110" />
                        <span className="text-sm">Sign In to Dashboard</span>
                      </>
                    )}
                  </button>
                </form>

                {/* System Info - Responsive */}
                <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-white/10">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#4ADE80] animate-pulse"></div>
                      <span className="text-xs text-[#CBD5E1]">70% Accuracy</span>
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/20"></div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#60A5FA]"></div>
                      <span className="text-xs text-[#CBD5E1]">Real-time</span>
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/20"></div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#F472B6]"></div>
                      <span className="text-xs text-[#CBD5E1]">HIPAA</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer - Responsive */}
              <div className="mt-4 sm:mt-6 lg:mt-8 text-center">
                <p className="text-xs text-[#CBD5E1]/50">
                  © 2025 SmartMRI AI. All medical data is encrypted and securely stored.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Professional Visualization (Hidden on mobile) */}
        <div className="hidden lg:flex flex-1 relative overflow-hidden">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0A1429] via-[#0D1B3D] to-[#1E3A8A]"></div>
          
          {/* Animated Grid Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `linear-gradient(white 1px, transparent 1px),
                               linear-gradient(90deg, white 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
            }}></div>
          </div>

          {/* Floating Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-[#1E90FF]/20 to-transparent rounded-full blur-xl"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-gradient-to-tr from-[#2DD4BF]/20 to-transparent rounded-full blur-xl"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-r from-[#FFEB3B]/10 to-transparent rounded-full blur-xl"></div>
          </div>

          {/* Main Content - Reduced height */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
            {/* Brain Visualization Container */}
            <div className="max-w-lg w-full">
              {/* Header */}
              <div className="mb-4 sm:mb-6 text-center">
                <h3 className="text-xl font-bold text-white mb-2">AI-Powered Brain Tumor Analysis</h3>
                <p className="text-sm text-[#CBD5E1]/70">Advanced neural network for medical diagnosis</p>
              </div>

              {/* Brain Image Card */}
              <div className="relative group">
                {/* Glow Effect */}
                <div className="absolute -inset-2 bg-gradient-to-r from-[#1E90FF] via-[#2DD4BF] to-[#FFEB3B] rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
                
                {/* Main Card */}
                <div className="relative bg-gradient-to-br from-[#0D1B3D]/80 to-[#1F3C88]/80 backdrop-blur-xl rounded-xl border border-white/20 p-4 shadow-xl">
                  {/* Neural Connections Animation */}
                  <div className="absolute inset-0 overflow-hidden rounded-xl">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-0.5 bg-gradient-to-b from-[#1E90FF] via-[#2DD4BF] to-transparent"
                        style={{
                          left: `${Math.random() * 100}%`,
                          top: `${Math.random() * 100}%`,
                          height: '80px',
                          animation: `neuralFloat 3s ease-in-out ${i * 0.15}s infinite`,
                        }}
                      ></div>
                    ))}
                  </div>

                  {/* Brain Image */}
                  <div className="relative z-10">
                    <img
                      src={getImageUrl()}
                      alt="3D Brain MRI Visualization"
                      className="w-full h-auto rounded-lg shadow-lg transform group-hover:scale-[1.01] transition-transform duration-700"
                      style={{
                        filter: `
                          drop-shadow(0 4px 12px rgba(30, 144, 255, 0.3))
                          drop-shadow(0 0 20px rgba(45, 212, 191, 0.2))
                        `,
                      }}
                    />
                  </div>

                  {/* Live Analysis Overlay */}
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#1F3C88] to-[#0D1B3D] backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 shadow-lg">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-[#FFEB3B] rounded-full animate-pulse"></div>
                        <span className="text-xs font-medium text-white">Live Analysis</span>
                      </div>
                      <div className="w-px h-3 bg-white/30"></div>
                      <span className="text-xs text-[#CBD5E1]">Neural Network v1.1.0</span>
                      {/* <div className="w-px h-3 bg-white/30"></div> */}
                      <span className="text-xs text-[#4ADE80] font-medium">70% Accuracy</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add CSS animations */}
      <style>{`
        @keyframes neuralFloat {
          0%, 100% { 
            opacity: 0.1; 
            transform: translateY(0) rotate(0deg);
          }
          50% { 
            opacity: 0.4; 
            transform: translateY(-10px) rotate(180deg);
          }
        }
        
        /* Responsive container */
        @media (max-width: 640px) {
          .container {
            padding-left: 1rem;
            padding-right: 1rem;
          }
        }
        
        /* Prevent horizontal scroll */
        .overflow-hidden {
          overflow-x: hidden;
        }
      `}</style>
    </div>
  );
};

export default Login;