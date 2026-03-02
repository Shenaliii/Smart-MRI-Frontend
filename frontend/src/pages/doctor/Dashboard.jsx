// pages/doctor/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { doctorAPI } from "../../services/api";
import {
  Activity,
  Brain,
  Calendar,
  Download,
  FileText,
  Filter,
  Search,
  Settings,
  Users,
  AlertCircle,
  BarChart3,
  Clock,
  TrendingUp,
  Shield,
  Eye,
  User,
  Mail,
  CheckCircle,
  Key,
  EyeOff,
  EyeIcon,
  X,
  Loader,
} from "lucide-react";
import toast from "react-hot-toast";

import PatientOverview from "../patient/Dashboard";
import { useNavigate } from "react-router-dom";

import { Link } from "react-router-dom";

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    totalScans: 0,
    pendingReports: 0,
    accuracyRate: 70,
    avgProcessingTime: "10-30s",
  });
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});

  const navigate = useNavigate();

  const [currentTime, setCurrentTime] = useState("");
  const [recentReports, setRecentReports] = useState([]);

  useEffect(() => {
    loadProfile();
    loadRecentReports();
    updateTime();
    
    // Update time every minute
    const intervalId = setInterval(updateTime, 60000);
    
    return () => clearInterval(intervalId);
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await doctorAPI.getProfile();
      console.log("Profile response:", response); // Debug log
      
      // Handle the response structure
      if (response) {
        setProfile(response);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const loadRecentReports = async () => {
    try {
      const response = await doctorAPI.getMyReports();
      console.log("Reports response:", response); // Debug log
      
      if (response && response.reports) {
        // Get the 4 most recent reports
        const sortedReports = response.reports
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 4);
        
        setRecentReports(sortedReports);
        
        // Update stats
        const totalScans = response.reports.length;
        const pendingReports = response.reports.filter(
          report => report.status === "generated"
        ).length;
        
        setStats(prev => ({
          ...prev,
          totalScans,
          pendingReports
        }));
      }
    } catch (error) {
      console.error("Error loading reports:", error);
      toast.error("Failed to load recent reports");
    }
  };

  // Function to get Sri Lanka time in 12-hour format with date
  const updateTime = () => {
    try {
      // Create date object for current time
      const now = new Date();
      
      // Format Sri Lanka time (Asia/Colombo timezone)
      const sriLankaFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      
      // Split the formatted string to extract parts
      const formatted = sriLankaFormatter.formatToParts(now);
      
      // Extract date and time components
      let year = '', month = '', day = '', hour = '', minute = '', dayPeriod = '';
      
      formatted.forEach(part => {
        switch(part.type) {
          case 'year': year = part.value; break;
          case 'month': month = part.value; break;
          case 'day': day = part.value; break;
          case 'hour': hour = part.value; break;
          case 'minute': minute = part.value; break;
          case 'dayPeriod': dayPeriod = part.value; break;
        }
      });
      
      // Remove any leading zeros from day
      day = parseInt(day).toString();
      
      // Get day suffix
      const daySuffix = getDaySuffix(parseInt(day));
      
      // Format the date
      const formattedDate = `${day}${daySuffix} of ${month}, ${year}`;
      
      // Format the time (remove any space before AM/PM and ensure consistent formatting)
      const formattedTime = `${hour}:${minute} ${dayPeriod}`;
      
      // Update state
      setCurrentTime(`${formattedDate} • ${formattedTime}`);
      
    } catch (error) {
      console.error("Error formatting time:", error);
      // Fallback to local time if timezone fails
      const now = new Date();
      const day = now.getDate();
      const daySuffix = getDaySuffix(day);
      const month = now.toLocaleDateString('en-US', { month: 'long' });
      const year = now.getFullYear();
      const time = now.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }).replace(/\s+/g, ' ');
      
      setCurrentTime(`${day}${daySuffix} of ${month}, ${year} • ${time}`);
    }
  };

  // Helper function to get day suffix (st, nd, rd, th)
  const getDaySuffix = (day) => {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Format time for display (12-hour format)
  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Invalid time';
    }
  };

  // Get status display and color
  const getStatusInfo = (status) => {
    switch (status) {
      case 'generated':
        return {
          text: 'Generated',
          color: 'bg-accent/10 text-accent',
          icon: FileText
        };
      case 'reviewed':
        return {
          text: 'Reviewed',
          color: 'bg-[#2DD4BF]/10 text-[#2DD4BF]',
          icon: CheckCircle
        };
      case 'sent':
        return {
          text: 'Sent',
          color: 'bg-[#1E90FF]/10 text-[#1E90FF]',
          icon: Mail
        };
      default:
        return {
          text: status || 'Unknown',
          color: 'bg-white/10 text-white',
          icon: FileText
        };
    }
  };

  // Extract doctor name from profile or user context
  const getDoctorName = () => {
    // Priority: profile data > user context > fallback
    if (profile?.doctor_name) {
      return profile.doctor_name;
    }
    if (user?.doctor_name) {
      return user.doctor_name;
    }
    if (user?.username) {
      return user.username;
    }
    return "Doctor";
  };

  // Get specialization from profile or user
  const getSpecialization = () => {
    if (profile?.specialization) {
      return profile.specialization;
    }
    if (user?.specialization) {
      return user.specialization;
    }
    return "Neurology"; // Default
  };

  // Password Change Functions
  const handlePasswordChange = async () => {
    // Validate form
    const errors = {};
    
    if (!passwordForm.current_password.trim()) {
      errors.current_password = "Current password is required";
    }
    
    if (!passwordForm.new_password.trim()) {
      errors.new_password = "New password is required";
    } else if (passwordForm.new_password.length < 6) {
      errors.new_password = "Password must be at least 6 characters";
    }
    
    if (!passwordForm.confirm_password.trim()) {
      errors.confirm_password = "Please confirm your new password";
    } else if (passwordForm.new_password !== passwordForm.confirm_password) {
      errors.confirm_password = "Passwords do not match";
    }
    
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }
    
    try {
      setChangingPassword(true);
      setPasswordErrors({});
      
      // Prepare data for API
      const passwordData = {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      };
      
      // Call the API
      const response = await doctorAPI.changePassword(passwordData);
      
      if (response.success) {
        toast.success("Password changed successfully!");
        // Reset form and close modal
        setPasswordForm({
          current_password: "",
          new_password: "",
          confirm_password: ""
        });
        setShowPasswordModal(false);
      } else {
        toast.error("Failed to change password");
      }
    } catch (error) {
      console.error("Error changing password:", error);
      if (error.detail) {
        if (error.detail.includes("Current password is incorrect")) {
          setPasswordErrors({ current_password: "Current password is incorrect" });
        } else {
          toast.error(error.detail || "Failed to change password");
        }
      } else {
        toast.error("An error occurred while changing password");
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handlePasswordInputChange = (field, value) => {
    setPasswordForm(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error for this field when user starts typing
    if (passwordErrors[field]) {
      setPasswordErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const togglePasswordVisibility = (field) => {
    switch (field) {
      case 'current':
        setShowCurrentPassword(!showCurrentPassword);
        break;
      case 'new':
        setShowNewPassword(!showNewPassword);
        break;
      case 'confirm':
        setShowConfirmPassword(!showConfirmPassword);
        break;
    }
  };

  const resetPasswordForm = () => {
    setPasswordForm({
      current_password: "",
      new_password: "",
      confirm_password: ""
    });
    setPasswordErrors({});
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary-text">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-bg">
      {/* Top Navigation */}
      <nav className="bg-panel-bg/50 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-secondary-text bg-clip-text text-transparent">
                  SmartMRI Doctor Portal
                </h1>
                <p className="text-xs text-secondary-text">
                  Advanced Brain Analysis System
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <a
                href="/doctor/dashboard"
                className="flex items-center gap-2 text-accent hover:text-accent/80 transition-colors"
              >
                <Activity className="w-4 h-4" />
                <span className="font-medium">Dashboard</span>
              </a>
              {/*}
              <button
                onClick={()=>navigate('/doctor/dashboard/patient')}
                className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Patients</span>
              </button>*/}

              <a
                href="/doctor/dashboard/patient"
                className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors"
              >
                <Users className="w-4 h-4" />
                <span>Patients</span>
              </a>

              <a
                href="/doctor/reports"
                className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Reports</span>
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent to-transparent rounded-full blur opacity-20"></div>
              <div className="relative flex items-center gap-3 bg-panel-bg/80 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
                <div className="w-8 h-8 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-full flex items-center justify-center">
                  <span className="font-bold text-sm">
                    {getDoctorName()[4] || "Doctor"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">{getDoctorName()}</p>
                  <p className="text-xs text-secondary-text">
                    {getSpecialization()}
                  </p>
                </div>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="ml-4 px-3 py-1 bg-white/5 hover:bg-white/10 text-sm rounded-lg transition-colors flex items-center gap-1"
                >
                  <Key className="w-3 h-3" />
                  Change Password
                </button>
                <button
                  onClick={logout}
                  className="px-4 py-1.5 bg-white/5 hover:bg-white/10 text-sm rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-panel-bg border border-white/10 rounded-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Key className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Change Password</h3>
                    <p className="text-sm text-secondary-text">
                      Update your account password
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    resetPasswordForm();
                  }}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordForm.current_password}
                      onChange={(e) => handlePasswordInputChange("current_password", e.target.value)}
                      className={`w-full px-4 py-3 bg-white/5 border ${
                        passwordErrors.current_password
                          ? "border-red-500/50"
                          : "border-white/10"
                      } rounded-xl focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all`}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-text hover:text-white"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.current_password && (
                    <p className="mt-1 text-sm text-red-500">
                      {passwordErrors.current_password}
                    </p>
                  )}
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.new_password}
                      onChange={(e) => handlePasswordInputChange("new_password", e.target.value)}
                      className={`w-full px-4 py-3 bg-white/5 border ${
                        passwordErrors.new_password
                          ? "border-red-500/50"
                          : "border-white/10"
                      } rounded-xl focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all`}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-text hover:text-white"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.new_password && (
                    <p className="mt-1 text-sm text-red-500">
                      {passwordErrors.new_password}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-secondary-text">
                    Must be at least 6 characters long
                  </p>
                </div>

                {/* Confirm New Password */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordForm.confirm_password}
                      onChange={(e) => handlePasswordInputChange("confirm_password", e.target.value)}
                      className={`w-full px-4 py-3 bg-white/5 border ${
                        passwordErrors.confirm_password
                          ? "border-red-500/50"
                          : "border-white/10"
                      } rounded-xl focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all`}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-text hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <EyeIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.confirm_password && (
                    <p className="mt-1 text-sm text-red-500">
                      {passwordErrors.confirm_password}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    resetPasswordForm();
                  }}
                  className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
                  disabled={changingPassword}
                >
                  Cancel
                </button>
                <button
                  onClick={handlePasswordChange}
                  disabled={changingPassword}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-medium rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {changingPassword ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Changing...
                    </>
                  ) : (
                    "Change Password"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome Banner */}
        <div className="mb-8 relative overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1B3D] via-[#1E3A8A] to-[#2563EB]"></div>
          <div className="relative p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  Welcome back, {getDoctorName()}
                </h1>
                <p className="text-secondary-text mb-4">
                  {stats.pendingReports} pending reports • {currentTime}
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 text-accent rounded-full text-sm">
                    <Shield className="w-4 h-4" />
                    <span>HIPAA Compliant Session</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1E90FF]/10 text-[#1E90FF] rounded-full text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>System Accuracy: {stats.accuracyRate}%</span>
                  </div>
                </div>
              </div>
              <Link to="/doctor/reports-generate">
                <button className="px-6 py-3 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-semibold rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  New Scan
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-accent/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#1E90FF]/10 rounded-xl">
                <Brain className="w-6 h-6 text-[#1E90FF]" />
              </div>
              <span className="text-sm text-secondary-text">Reports</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.totalScans}</h3>
            <p className="text-secondary-text">Total MRI Scans</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-full bg-white/5 rounded-full h-2">
                  <div
                    className="bg-[#1E90FF] h-2 rounded-full"
                    style={{ width: "85%" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#F3B6C6]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#F3B6C6]/10 rounded-xl">
                <AlertCircle className="w-6 h-6 text-[#F3B6C6]" />
              </div>
              <span className="text-sm text-secondary-text">
                Require Attention
              </span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.pendingReports}</h3>
            <p className="text-secondary-text">Pending Reports</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#F3B6C6] rounded-full animate-pulse"></div>
                <span className="text-sm">Requires review</span>
              </div>
            </div>
          </div>

          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#2DD4BF]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#2DD4BF]/10 rounded-xl">
                <TrendingUp className="w-6 h-6 text-[#2DD4BF]" />
              </div>
              <span className="text-sm text-secondary-text">Average</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.accuracyRate}%</h3>
            <p className="text-secondary-text">Detection Accuracy</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-white/5 rounded-full h-2">
                  <div
                    className="bg-[#2DD4BF] h-2 rounded-full"
                    style={{ width: "99.3%" }}
                  ></div>
                </div>
                <span className="text-sm font-medium">A+ Rating</span>
              </div>
            </div>
          </div>

          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-accent/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-accent/10 rounded-xl">
                <Clock className="w-6 h-6 text-accent" />
              </div>
              <span className="text-sm text-secondary-text">Processing</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">
              {stats.avgProcessingTime}
            </h3>
            <p className="text-secondary-text">Avg. Processing Time</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-secondary-text">AI Analysis</span>
                <span className="text-accent">Real-time</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Reports & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Reports */}
          <div className="lg:col-span-2">
            <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Recent Reports</h2>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-text" />
                    <input
                      type="text"
                      placeholder="Search reports..."
                      className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                  <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                    <Filter className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {recentReports.length === 0 ? (
                  <div className="text-center py-8 text-secondary-text">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-white/20" />
                    <p>No reports found</p>
                    <Link to="/doctor/reports-generate" className="text-accent hover:text-accent/80 text-sm mt-2 inline-block">
                      Create your first report
                    </Link>
                  </div>
                ) : (
                  recentReports.map((report) => {
                    const statusInfo = getStatusInfo(report.status);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <div
                        key={report._id}
                        className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-colors group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-accent/20">
                            <User className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <h4 className="font-medium">
                              {report.patient_info?.full_name || "Unknown Patient"}
                            </h4>
                            <div className="flex items-center gap-3 text-sm text-secondary-text">
                              <span>Age: {report.age || "N/A"}</span>
                              <span>•</span>
                              <span>Scan Date: {formatDate(report.created_at)}</span>
                              <span>•</span>
                              <span>Time: {formatTime(report.created_at)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div
                            className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}
                          >
                            <StatusIcon className="w-3 h-3 inline-block mr-1" />
                            <span className="capitalize">{statusInfo.text}</span>
                          </div>
                          <Link to={`/doctor/reports?view=${report._id}`}>
                            <button className="p-2 hover:bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                              <Eye className="w-4 h-4" />
                            </button>
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              
              {recentReports.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/10">
                  <Link 
                    to="/doctor/reports" 
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-sm"
                  >
                    <span>View All Reports</span>
                    <FileText className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
              <div className="space-y-3">
                <Link to="/doctor/reports-generate">
                  <button className="w-full flex items-center gap-3 mb-3 p-4 bg-gradient-to-r from-[#1E90FF]/10 to-transparent hover:from-[#1E90FF]/20 rounded-xl border border-[#1E90FF]/20 transition-all group">
                    <div className="p-2 bg-[#1E90FF]/20 rounded-lg">
                      <FileText className="w-5 h-5 text-[#1E90FF]" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-medium">Generate Report</h4>
                      <p className="text-sm text-secondary-text">
                        Create AI-assisted diagnosis
                      </p>
                    </div>
                  </button>
                </Link>

                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-accent/10 to-transparent hover:from-accent/20 rounded-xl border border-accent/20 transition-all group"
                >
                  <div className="p-2 bg-accent/20 rounded-lg">
                    <Key className="w-5 h-5 text-accent" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-medium">Change Password</h4>
                    <p className="text-sm text-secondary-text">
                      Update account password
                    </p>
                  </div>
                </button>

                {/* <Link to="/doctor/patients">
                  <button className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-[#2DD4BF]/10 to-transparent hover:from-[#2DD4BF]/20 rounded-xl border border-[#2DD4BF]/20 transition-all group">
                    <div className="p-2 bg-[#2DD4BF]/20 rounded-lg">
                      <Users className="w-5 h-5 text-[#2DD4BF]" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-medium">Manage Patients</h4>
                      <p className="text-sm text-secondary-text">
                        View and manage patient records
                      </p>
                    </div>
                  </button>
                </Link> */}

                {/* <Link to="/doctor/reports">
                  <button className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-accent/10 to-transparent hover:from-accent/20 rounded-xl border border-accent/20 transition-all group">
                    <div className="p-2 bg-accent/20 rounded-lg">
                      <Download className="w-5 h-5 text-accent" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-medium">Export Reports</h4>
                      <p className="text-sm text-secondary-text">
                        Download reports and scans
                      </p>
                    </div>
                  </button>
                </Link> */}

                {/* <Link to="/doctor/profile">
                  <button className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-white/5 to-transparent hover:from-white/10 rounded-xl border border-white/10 transition-all group">
                    <div className="p-2 bg-white/10 rounded-lg">
                      <Settings className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-medium">Profile Settings</h4>
                      <p className="text-sm text-secondary-text">
                        Preferences and profile
                      </p>
                    </div>
                  </button>
                </Link> */}
              </div>
            </div>

            {/* System Status */}
            <div className="mt-6 bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <h3 className="font-medium mb-4">System Status</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-secondary-text">AI Model</span>
                    <span className="text-[#2DD4BF]">Online</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2">
                    <div
                      className="bg-[#2DD4BF] h-2 rounded-full"
                      style={{ width: "98%" }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-secondary-text">Database</span>
                    <span className="text-[#2DD4BF]">Healthy</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2">
                    <div
                      className="bg-[#2DD4BF] h-2 rounded-full"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-secondary-text">Security</span>
                    <span className="text-accent">Active</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;