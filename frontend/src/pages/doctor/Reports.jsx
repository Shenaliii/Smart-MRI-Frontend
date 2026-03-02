// pages/doctor/Reports.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { doctorAPI } from "../../services/api";
import {
  Activity,
  Brain,
  Users,
  FileText,
  Search,
  Filter,
  Calendar,
  User,
  Download,
  Mail,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Clock,
  Plus,
  RefreshCw,
  X,
  Settings,
  BarChart3,
  TrendingUp,
  Shield,
} from "lucide-react";
import toast from "react-hot-toast";

const Reports = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [stats, setStats] = useState({
    total: 0,
    generated: 0,
    reviewed: 0,
    sent: 0,
  });
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    loadProfile();
    loadReports();
    updateTime();

    // Update time every minute
    const intervalId = setInterval(updateTime, 60000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, searchTerm, statusFilter, dateFilter]);

  const loadProfile = async () => {
    try {
      const response = await doctorAPI.getProfile();
      if (response) {
        setProfile(response);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await doctorAPI.getMyReports();

      if (response && response.reports) {
        setReports(response.reports);
        calculateStats(response.reports);
      }
    } catch (error) {
      console.error("Error loading reports:", error);
      toast.error("Failed to load reports");
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (reportsList) => {
    const stats = {
      total: reportsList.length,
      generated: reportsList.filter((r) => r.status === "generated").length,
      reviewed: reportsList.filter((r) => r.status === "reviewed").length,
      sent: reportsList.filter((r) => r.status === "sent").length,
    };
    setStats(stats);
  };

  const filterReports = () => {
    let filtered = [...reports];

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (report) =>
          report.patient_info?.full_name?.toLowerCase().includes(term) ||
          report.patient_info?.patient_id?.toLowerCase().includes(term) ||
          report._id?.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((report) => report.status === statusFilter);
    }

    // Apply date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const cutoffDate = new Date();

      switch (dateFilter) {
        case "today":
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case "week":
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case "month":
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
        case "year":
          cutoffDate.setFullYear(now.getFullYear() - 1);
          break;
      }

      filtered = filtered.filter((report) => {
        const reportDate = new Date(report.created_at);
        return reportDate >= cutoffDate;
      });
    }

    setFilteredReports(filtered);
    setCurrentPage(1);
  };

  const handleDeleteReport = async (reportId) => {
    try {
      await doctorAPI.deleteReport(reportId);
      toast.success("Report deleted successfully");
      loadReports();
      setShowDeleteModal(false);
    } catch (error) {
      console.error("Error deleting report:", error);
      toast.error("Failed to delete report");
    }
  };

  // Function to get Sri Lanka time
  const updateTime = () => {
    try {
      const now = new Date();
      const sriLankaFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Colombo",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const formatted = sriLankaFormatter.formatToParts(now);
      let year = "",
        month = "",
        day = "",
        hour = "",
        minute = "",
        dayPeriod = "";

      formatted.forEach((part) => {
        switch (part.type) {
          case "year":
            year = part.value;
            break;
          case "month":
            month = part.value;
            break;
          case "day":
            day = part.value;
            break;
          case "hour":
            hour = part.value;
            break;
          case "minute":
            minute = part.value;
            break;
          case "dayPeriod":
            dayPeriod = part.value;
            break;
        }
      });

      day = parseInt(day).toString();
      const daySuffix = getDaySuffix(parseInt(day));
      const formattedDate = `${day}${daySuffix} of ${month}, ${year}`;
      const formattedTime = `${hour}:${minute} ${dayPeriod}`;

      setCurrentTime(`${formattedDate} • ${formattedTime}`);
    } catch (error) {
      console.error("Error formatting time:", error);
      const now = new Date();
      const day = now.getDate();
      const daySuffix = getDaySuffix(day);
      const month = now.toLocaleDateString("en-US", { month: "long" });
      const year = now.getFullYear();
      const time = now
        .toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
        .replace(/\s+/g, " ");

      setCurrentTime(`${day}${daySuffix} of ${month}, ${year} • ${time}`);
    }
  };

  const getDaySuffix = (day) => {
    if (day >= 11 && day <= 13) return "th";
    switch (day % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatTime12Hour = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "generated":
        return { bg: "bg-accent/10", text: "text-accent", icon: Clock };
      case "reviewed":
        return {
          bg: "bg-[#2DD4BF]/10",
          text: "text-[#2DD4BF]",
          icon: CheckCircle,
        };
      case "sent":
        return { bg: "bg-[#1E90FF]/10", text: "text-[#1E90FF]", icon: Mail };
      default:
        return { bg: "bg-white/10", text: "text-white", icon: FileText };
    }
  };

  const getDoctorName = () => {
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

  const getSpecialization = () => {
    if (profile?.specialization) {
      return profile.specialization;
    }
    if (user?.specialization) {
      return user.specialization;
    }
    return "Neurology";
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReports = filteredReports.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const exportReport = (report) => {
    const dataStr = JSON.stringify(report, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const exportFileDefaultName = `MRI_Report_${
      report.patient_info?.full_name || report._id
    }.json`;

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  const handleSendEmail = async (reportId) => {
    const email = prompt("Enter recipient email:");
    if (email && email.includes("@")) {
      try {
        toast.success(`Report sent to ${email}`);
      } catch (error) {
        toast.error("Failed to send email");
      }
    } else if (email) {
      toast.error("Please enter a valid email address");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary-text">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-bg">
      {/* Top Navigation - Matching Dashboard */}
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
                className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors"
              >
                <Activity className="w-4 h-4" />
                <span>Dashboard</span>
              </a>
              <a
                href="/doctor/patients"
                className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors"
              >
                <Users className="w-4 h-4" />
                <span>Patients</span>
              </a>
              <a
                href="/doctor/reports"
                className="flex items-center gap-2 text-accent hover:text-accent/80 transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span className="font-medium">Reports</span>
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent to-transparent rounded-full blur opacity-20"></div>
              <div className="relative flex items-center gap-3 bg-panel-bg/80 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
                <div className="w-8 h-8 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-full flex items-center justify-center">
                  <span className="font-bold text-sm">
                    {getDoctorName()[0] || "D"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">{getDoctorName()}</p>
                  <p className="text-xs text-secondary-text">
                    {getSpecialization()}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="ml-4 px-4 py-1.5 bg-white/5 hover:bg-white/10 text-sm rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8 relative overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1B3D] via-[#1E3A8A] to-[#2563EB]"></div>
          <div className="relative p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  MRI Reports Management
                </h1>
                <p className="text-secondary-text mb-4">
                  {currentTime || "Loading time..."}
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 text-accent rounded-full text-sm">
                    <Shield className="w-4 h-4" />
                    <span>HIPAA Compliant Session</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1E90FF]/10 text-[#1E90FF] rounded-full text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>Total Reports: {stats.total}</span>
                  </div>
                </div>
              </div>
              <a href="/doctor/reports-generate">
                <button className="px-6 py-3 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-semibold rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  New Scan
                </button>
              </a>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-accent/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#1E90FF]/10 rounded-xl">
                <FileText className="w-6 h-6 text-[#1E90FF]" />
              </div>
              <span className="text-sm text-secondary-text">Total</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.total}</h3>
            <p className="text-secondary-text">Total Reports</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-full bg-white/5 rounded-full h-2">
                  <div
                    className="bg-[#1E90FF] h-2 rounded-full"
                    style={{ width: "100%" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#F3B6C6]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#F3B6C6]/10 rounded-xl">
                <Clock className="w-6 h-6 text-[#F3B6C6]" />
              </div>
              <span className="text-sm text-secondary-text">Awaiting</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.generated}</h3>
            <p className="text-secondary-text">Pending Review</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#F3B6C6] rounded-full animate-pulse"></div>
                <span className="text-sm">Require attention</span>
              </div>
            </div>
          </div>

          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#2DD4BF]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#2DD4BF]/10 rounded-xl">
                <CheckCircle className="w-6 h-6 text-[#2DD4BF]" />
              </div>
              <span className="text-sm text-secondary-text">Reviewed</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.reviewed}</h3>
            <p className="text-secondary-text">Reviewed Reports</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-white/5 rounded-full h-2">
                  <div
                    className="bg-[#2DD4BF] h-2 rounded-full"
                    style={{ width: "100%" }}
                  ></div>
                </div>
                <span className="text-sm font-medium">Verified</span>
              </div>
            </div>
          </div>

          <div className="bg-panel-bg/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-accent/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-accent/10 rounded-xl">
                <Mail className="w-6 h-6 text-accent" />
              </div>
              <span className="text-sm text-secondary-text">Shared</span>
            </div>
            <h3 className="text-3xl font-bold mb-1">{stats.sent}</h3>
            <p className="text-secondary-text">Emails Sent</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-secondary-text">Distribution</span>
                <span className="text-accent">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Reports Table */}
        <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex-1 w-full">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-text" />
                <input
                  type="text"
                  placeholder="Search by patient name, ID, or report ID..."
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2"
                  >
                    <X className="w-4 h-4 text-secondary-text hover:text-white" />
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <select
                className="px-4 py-3 bg-panel-bg border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-white"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                  paddingRight: "2.5rem",
                  appearance: "none",
                }}
              >
                <option value="all" className="bg-panel-bg text-white">
                  All Status
                </option>
                <option value="generated" className="bg-panel-bg text-white">
                  Generated
                </option>
                <option value="reviewed" className="bg-panel-bg text-white">
                  Reviewed
                </option>
                <option value="sent" className="bg-panel-bg text-white">
                  Sent
                </option>
              </select>

              <select
                className="px-4 py-3 bg-panel-bg border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-white"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                  paddingRight: "2.5rem",
                  appearance: "none",
                }}
              >
                <option value="all" className="bg-panel-bg text-white">
                  All Time
                </option>
                <option value="today" className="bg-panel-bg text-white">
                  Today
                </option>
                <option value="week" className="bg-panel-bg text-white">
                  Past Week
                </option>
                <option value="month" className="bg-panel-bg text-white">
                  Past Month
                </option>
                <option value="year" className="bg-panel-bg text-white">
                  Past Year
                </option>
              </select>
              <button
                onClick={loadReports}
                className="p-3 hover:bg-white/5 rounded-xl transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Reports Table */}
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-sm font-medium text-secondary-text">
                    Patient
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-secondary-text">
                    Report ID
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-secondary-text">
                    Created
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-secondary-text">
                    Status
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-secondary-text">
                    File Type
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-secondary-text">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentReports.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-secondary-text"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <FileText className="w-12 h-12 text-white/20" />
                        <p>No reports found</p>
                        {searchTerm ||
                        statusFilter !== "all" ||
                        dateFilter !== "all" ? (
                          <button
                            onClick={() => {
                              setSearchTerm("");
                              setStatusFilter("all");
                              setDateFilter("all");
                            }}
                            className="mt-2 text-accent hover:text-accent/80 text-sm"
                          >
                            Clear filters
                          </button>
                        ) : (
                          <a
                            href="/doctor/reports-generate"
                            className="mt-2 text-accent hover:text-accent/80 text-sm"
                          >
                            Create your first report
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  currentReports.map((report) => {
                    const StatusIcon = getStatusColor(report.status).icon;

                    return (
                      <tr
                        key={report._id}
                        className="border-b border-white/10 hover:bg-white/5 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                              <p className="font-medium">
                                {report.patient_info?.full_name ||
                                  "Unknown Patient"}
                              </p>
                              <p className="text-sm text-secondary-text">
                                {report.patient_info?.patient_id || "N/A"} •{" "}
                                {report.age || "Age N/A"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">
                            <p className="font-mono">
                              {report._id?.substring(0, 12)}...
                            </p>
                            <p className="text-secondary-text text-xs">
                              Click to view full ID
                            </p>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">
                            <p>{formatDate(report.created_at)}</p>
                            {/* <p className="text-secondary-text text-xs">
                              {formatTime12Hour(report.created_at)}
                            </p> */}
                          </div>
                        </td>
                        <td className="p-4">
                          <div
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                              getStatusColor(report.status).bg
                            } ${getStatusColor(report.status).text}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span className="capitalize">{report.status}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="p-2 bg-white/5 rounded-lg">
                              <FileText className="w-4 h-4" />
                            </div>
                            <span className="capitalize">
                              {report.file_type}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedReport(report)}
                              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                              title="View Report"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {/* <button
                              onClick={() => exportReport(report)}
                              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                              title="Export Report"
                            >
                              <Download className="w-4 h-4" />
                            </button> */}
                            {/* <button
                              onClick={() => handleSendEmail(report._id)}
                              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                              title="Send Email"
                            >
                              <Mail className="w-4 h-4" />
                            </button> */}
                            <button
                              onClick={() => {
                                setReportToDelete(report);
                                setShowDeleteModal(true);
                              }}
                              className="p-2 hover:bg-[#F3B6C6]/10 text-[#F3B6C6] hover:text-[#F3B6C6]/80 rounded-lg transition-colors"
                              title="Delete Report"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-secondary-text">
                Showing {indexOfFirstItem + 1} to{" "}
                {Math.min(indexOfLastItem, filteredReports.length)} of{" "}
                {filteredReports.length} reports
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 hover:bg-white/5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-10 h-10 rounded-lg transition-colors ${
                        currentPage === page
                          ? "bg-accent text-primary-bg"
                          : "hover:bg-white/5"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 hover:bg-white/5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-panel-bg rounded-2xl border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Report Details</h2>
                  <p className="text-secondary-text">
                    MRI Report ID: {selectedReport._id}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6">
              {/* Patient Info */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">
                  Patient Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">Full Name</p>
                    <p className="font-medium">
                      {selectedReport.patient_info?.full_name}
                    </p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">Patient ID</p>
                    <p className="font-medium">
                      {selectedReport.patient_info?.patient_id}
                    </p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">Age</p>
                    <p className="font-medium">{selectedReport.age || "N/A"}</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">Gender</p>
                    <p className="font-medium capitalize">
                      {selectedReport.patient_info?.gender}
                    </p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl md:col-span-2">
                    <p className="text-secondary-text text-sm">
                      Medical History
                    </p>
                    <p className="font-medium">
                      {selectedReport.patient_info?.medical_History ||
                        "No medical history provided"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Report Content */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">Report Content</h3>
                <div className="bg-white/5 p-6 rounded-xl">
                  <h4 className="font-semibold mb-2">AI Generated Report</h4>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {selectedReport.generated_report ||
                      "No report content available"}
                  </div>
                </div>
              </div>

              {/* Technical Details */}
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  Technical Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">File Type</p>
                    <p className="font-medium capitalize">
                      {selectedReport.file_type}
                    </p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">Status</p>
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                        getStatusColor(selectedReport.status).bg
                      } ${getStatusColor(selectedReport.status).text}`}
                    >
                      <span className="capitalize">
                        {selectedReport.status}
                      </span>
                    </div>
                  </div>
                  {/* <div className="bg-white/5 p-4 rounded-xl">
                    <p className="text-secondary-text text-sm">Created</p>
                    <p className="font-medium">
                      {formatDateTime(selectedReport.created_at)}
                    </p>
                  </div> */}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-white/10 flex justify-end gap-4">
              {/* <button
                onClick={() => exportReport(selectedReport)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button> */}
              <button
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 bg-accent hover:bg-accent/90 text-primary-bg rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && reportToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-panel-bg rounded-2xl border border-white/10 w-full max-w-md">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#F3B6C6]/10 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-[#F3B6C6]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Delete Report</h2>
                  <p className="text-secondary-text text-sm">
                    This action cannot be undone
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="mb-4">
                Are you sure you want to delete the report for{" "}
                <span className="font-semibold">
                  {reportToDelete.patient_info?.full_name}
                </span>
                ?
              </p>
              <div className="bg-white/5 p-4 rounded-xl mb-6">
                <p className="text-sm text-secondary-text">Report ID:</p>
                <p className="font-mono text-sm">{reportToDelete._id}</p>
              </div>
            </div>
            <div className="p-6 border-t border-white/10 flex justify-end gap-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setReportToDelete(null);
                }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteReport(reportToDelete._id)}
                className="px-4 py-2 bg-[#F3B6C6] hover:bg-[#F3B6C6]/90 text-primary-bg rounded-xl transition-colors"
              >
                Delete Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;