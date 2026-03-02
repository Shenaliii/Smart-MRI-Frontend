import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  FileText, 
  Download,
  Eye,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  RefreshCw,
  Info,
  CheckCircle,
  XCircle,
  Activity
} from "lucide-react";
import { doctorAPI, adminAPI } from "../../services/api";
import toast from "react-hot-toast";

const ReportDetails = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load reports
      const reportsData = await doctorAPI.getMyReports();
      console.log("Reports data:", reportsData);
      
      // Extract reports array from response
      const reportsArray = reportsData?.reports || [];
      
      // Load doctors for name lookup
      const doctorsData = await adminAPI.getAllDoctors();
      const doctorsArray = Array.isArray(doctorsData) ? doctorsData : [];
      setDoctors(doctorsArray);
      
      // Process reports to include doctor names and patient info
      const processedReports = reportsArray.map(report => {
        // Find doctor by ID
        const doctor = doctorsArray.find(d => 
          d._id === report.doctor_id || 
          d.id === report.doctor_id ||
          d.user_id === report.doctor_id
        );
        
        // Extract patient info from report
        const patientInfo = report.patient_info || {};
        const patientName = patientInfo.full_name || "Unknown Patient";
        const patientAge = patientInfo.age || report.age || "N/A";
        const patientGender = patientInfo.gender || "N/A";
        
        // Extract report ID
        const reportId = report._id || report.report_id || report.id;
        
        // Extract diagnosis from generated_report
        const generatedReport = report.generated_report || "";
        let diagnosis = "";
        if (generatedReport.includes("Diagnosis:")) {
          const diagnosisMatch = generatedReport.match(/Diagnosis:([\s\S]*?)(?=Recommendations:|Findings:|$)/i);
          diagnosis = diagnosisMatch ? diagnosisMatch[1].trim() : "";
        }
        
        // Extract findings text - handle both string and object
        let findingsText = "";
        let findingsObject = null;
        if (typeof report.findings === 'string') {
          findingsText = report.findings;
          // Try to parse string as JSON
          try {
            findingsObject = JSON.parse(report.findings);
          } catch (e) {
            findingsObject = null;
          }
        } else if (typeof report.findings === 'object' && report.findings !== null) {
          findingsObject = report.findings;
          // Convert findings object to readable string
          findingsText = JSON.stringify(report.findings, null, 2);
        }
        
        // Extract recommendations
        let recommendations = "";
        if (generatedReport.includes("Recommendations:")) {
          const recMatch = generatedReport.match(/Recommendations:([\s\S]*?)(?=Diagnosis:|Findings:|$)/i);
          recommendations = recMatch ? recMatch[1].trim() : "";
        }
        
        return {
          ...report,
          report_id: reportId,
          patient_name: patientName,
          patient_age: patientAge,
          patient_gender: patientGender,
          doctor_name: doctor ? 
            (doctor.doctor_name || doctor.full_name || doctor.email || "Unknown Doctor") : 
            "Unknown Doctor",
          doctor_email: doctor ? doctor.email : "N/A",
          doctor_id: report.doctor_id,
          diagnosis: diagnosis || report.diagnosis || "",
          findings: findingsText,
          findings_object: findingsObject, // Keep parsed object for detailed view
          recommendations: recommendations || report.recommendations || "",
          created_at: report.created_at || report.date || new Date().toISOString(),
          status: report.status || "completed"
        };
      });
      
      console.log("Processed reports:", processedReports);
      setReports(processedReports);
      
    } catch (error) {
      console.error("Error loading reports:", error);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const getDoctorInitials = (doctorName) => {
    if (!doctorName || doctorName === "Unknown Doctor") return "UD";
    return doctorName
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Filter and sort reports
  const filteredReports = reports.filter(report => {
    // Search filter
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = searchTerm === "" || 
      report.patient_name?.toLowerCase().includes(searchLower) ||
      report.doctor_name?.toLowerCase().includes(searchLower) ||
      report.report_id?.toLowerCase().includes(searchLower) ||
      report.diagnosis?.toLowerCase().includes(searchLower);
    
    // Status filter
    const matchesStatus = statusFilter === "all" || 
      report.status?.toLowerCase() === statusFilter.toLowerCase();
    
    // Date filter
    if (dateFilter === "today") {
      const reportDate = new Date(report.created_at);
      const today = new Date();
      return matchesSearch && matchesStatus && 
        reportDate.toDateString() === today.toDateString();
    }
    
    if (dateFilter === "week") {
      const reportDate = new Date(report.created_at);
      const today = new Date();
      const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      return matchesSearch && matchesStatus && reportDate >= oneWeekAgo;
    }
    
    if (dateFilter === "month") {
      const reportDate = new Date(report.created_at);
      const today = new Date();
      const oneMonthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
      return matchesSearch && matchesStatus && reportDate >= oneMonthAgo;
    }
    
    return matchesSearch && matchesStatus;
  });

  // Sort reports
  const sortedReports = [...filteredReports].sort((a, b) => {
    let aValue, bValue;
    
    switch (sortBy) {
      case "date":
        aValue = new Date(a.created_at);
        bValue = new Date(b.created_at);
        break;
      case "patient":
        aValue = a.patient_name?.toLowerCase() || "";
        bValue = b.patient_name?.toLowerCase() || "";
        break;
      case "doctor":
        aValue = a.doctor_name?.toLowerCase() || "";
        bValue = b.doctor_name?.toLowerCase() || "";
        break;
      default:
        aValue = a[sortBy] || "";
        bValue = b[sortBy] || "";
    }
    
    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReports = sortedReports.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedReports.length / itemsPerPage);

  const handleReportClick = (report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const handleExport = () => {
    toast.success("Exporting reports...");
    // Implement export functionality
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return "N/A";
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (error) {
      return "N/A";
    }
  };

  const getStatusColor = (status) => {
    if (!status) return 'bg-gray-500/10 text-gray-500';
    
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'completed':
      case 'generated':
      case 'sent':
        return 'bg-green-500/10 text-green-500';
      case 'pending':
      case 'processing':
        return 'bg-yellow-500/10 text-yellow-500';
      case 'failed':
      case 'error':
        return 'bg-red-500/10 text-red-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  const getStatusDotColor = (status) => {
    if (!status) return 'bg-gray-500';
    
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'completed':
      case 'generated':
      case 'sent':
        return 'bg-green-500';
      case 'pending':
      case 'processing':
        return 'bg-yellow-500';
      case 'failed':
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusDisplay = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Helper function to format findings object for display
  const renderFindings = (findings) => {
  if (!findings) return null;

  // STRING → SAFE
  if (typeof findings === "string") {
    return <p className="text-white whitespace-pre-wrap">{findings}</p>;
  }

  // OBJECT → CONTROLLED RENDER
  if (typeof findings === "object") {
    return (
      <div className="space-y-4">

        {/* Tumor Presence */}
        {"tumor_present" in findings && (
          <div className="flex items-center gap-2">
            {findings.tumor_present ? (
              <XCircle className="w-4 h-4 text-red-500" />
            ) : (
              <CheckCircle className="w-4 h-4 text-green-500" />
            )}
            <span className="text-white">
              Tumor Detected: {findings.tumor_present ? "Yes" : "No"}
            </span>
          </div>
        )}

        {/* Tumor Volume */}
        {typeof findings.tumor_volume_cc === "number" && (
          <div className="bg-white/5 p-3 rounded-lg">
            <h5 className="text-sm text-[#CBD5E1]">Tumor Volume</h5>
            <p className="text-white font-semibold">
              {findings.tumor_volume_cc.toFixed(2)} cc
            </p>
          </div>
        )}

        {/* Tumor Dimensions */}
        {findings.tumor_dimensions_mm && typeof findings.tumor_dimensions_mm === "object" && (
          <div className="bg-white/5 p-3 rounded-lg">
            <h5 className="text-sm text-[#CBD5E1]">Tumor Dimensions (mm)</h5>
            <p className="text-white">
              {findings.tumor_dimensions_mm.x} ×{" "}
              {findings.tumor_dimensions_mm.y} ×{" "}
              {findings.tumor_dimensions_mm.z}
            </p>
          </div>
        )}

        {/* Tumor Location (FIXED) */}
        {findings.tumor_location && (
          <div className="bg-white/5 p-3 rounded-lg">
            <h5 className="text-sm text-[#CBD5E1]">Tumor Location</h5>
            <p className="text-white text-sm whitespace-pre-wrap">
              {typeof findings.tumor_location === "object"
                ? JSON.stringify(findings.tumor_location, null, 2)
                : findings.tumor_location}
            </p>
          </div>
        )}

        {/* Confidence */}
        {typeof findings.confidence === "number" && (
          <div className="bg-white/5 p-3 rounded-lg">
            <h5 className="text-sm text-[#CBD5E1]">AI Confidence</h5>
            <p className="text-white">
              {(findings.confidence * 100).toFixed(1)}%
            </p>
          </div>
        )}

        {/* 🔥 SAFE FALLBACK FOR ANY EXTRA OBJECTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(findings).map(([key, value]) => {
            const skip = [
              "tumor_present",
              "tumor_volume_cc",
              "tumor_dimensions_mm",
              "tumor_location",
              "confidence"
            ];
            if (skip.includes(key)) return null;

            return (
              <div key={key} className="bg-white/5 p-3 rounded-lg">
                <h6 className="text-xs text-[#CBD5E1]">
                  {key.replace(/_/g, " ").toUpperCase()}
                </h6>
                <p className="text-white text-sm whitespace-pre-wrap">
                  {typeof value === "object"
                    ? JSON.stringify(value, null, 2)
                    : String(value)}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    );
  }

  return null;
};


  if (loading) {
    return (
      <div className="min-h-screen bg-[#050726] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D9F42E]"></div>
          <p className="text-[#CBD5E1]">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050726]">
      {/* Top Navigation */}
      <nav className="bg-[#1F3C88]/50 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-[#CBD5E1] bg-clip-text text-transparent">
                  SmartMRI Reports
                </h1>
                <p className="text-xs text-[#CBD5E1]">
                  All Generated Reports
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Generated Reports
              </h1>
              <p className="text-[#CBD5E1]">
                View and manage all MRI scan reports ({reports.length} total)
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* <button
                onClick={handleExport}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button> */}
              <button
                onClick={loadData}
                className="px-4 py-2 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white rounded-lg hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#CBD5E1]" />
                <input
                  type="text"
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-[#CBD5E1] focus:outline-none focus:border-[#1E90FF] transition-colors"
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#CBD5E1]" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#1E90FF] transition-colors appearance-none"
                >
                  <option className="bg-[#083378] text-white" value="all">All Status</option>
                  <option className="bg-[#083378] text-white" value="completed">Completed</option>
                  <option className="bg-[#083378] text-white" value="pending">Pending</option>
                  <option className="bg-[#083378] text-white" value="failed">Failed</option>
                </select>
              </div>

              {/* Date Filter */}
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#CBD5E1]" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#1E90FF] transition-colors appearance-none"
                >
                  <option className="bg-[#083378] text-white" value="all">All Time</option>
                  <option className="bg-[#083378] text-white" value="today">Today</option>
                  <option className="bg-[#083378] text-white" value="week">This Week</option>
                  <option className="bg-[#083378] text-white" value="month">This Month</option>
                </select>
              </div>

              {/* Sort */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#1E90FF] transition-colors appearance-none"
                >
                  <option className="bg-[#083378] text-white" value="date">Sort by Date</option>
                  <option className="bg-[#083378] text-white" value="patient">Sort by Patient</option>
                  <option className="bg-[#083378] text-white" value="doctor">Sort by Doctor</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#CBD5E1] hover:text-white"
                >
                  {sortOrder === "asc" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            {/* Filter Summary */}
            {sortedReports.length !== reports.length && (
              <div className="mt-4 text-sm text-[#CBD5E1]">
                Showing {sortedReports.length} of {reports.length} reports
                {searchTerm && (
                  <span className="ml-2 text-[#1E90FF]">• Search: "{searchTerm}"</span>
                )}
                {statusFilter !== "all" && (
                  <span className="ml-2 text-[#2DD4BF]">• Status: {statusFilter}</span>
                )}
                {dateFilter !== "all" && (
                  <span className="ml-2 text-[#D9F42E]">• Date: {dateFilter}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Reports Table */}
        <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            {sortedReports.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 mb-4">
                  <AlertCircle className="w-8 h-8 text-[#CBD5E1]" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">
                  {reports.length === 0 ? "No Reports Found" : "No Matching Reports"}
                </h3>
                <p className="text-[#CBD5E1] mb-6">
                  {reports.length === 0 
                    ? "No reports have been generated yet" 
                    : "Try changing your filters to see more results"}
                </p>
                {reports.length === 0 && (
                  <button
                    onClick={() => navigate("/admin/dashboard")}
                    className="px-4 py-2 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white rounded-lg hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all"
                  >
                    Go to Dashboard
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-white/5">
                    <th className="py-4 px-6 text-left text-sm font-medium text-[#CBD5E1]">
                      Report ID
                    </th>
                    <th className="py-4 px-6 text-left text-sm font-medium text-[#CBD5E1]">
                      Patient
                    </th>
                    <th className="py-4 px-6 text-left text-sm font-medium text-[#CBD5E1]">
                      Doctor
                    </th>
                    <th className="py-4 px-6 text-left text-sm font-medium text-[#CBD5E1]">
                      Date
                    </th>
                    <th className="py-4 px-6 text-left text-sm font-medium text-[#CBD5E1]">
                      Status
                    </th>
                    <th className="py-4 px-6 text-left text-sm font-medium text-[#CBD5E1]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {currentReports.map((report, index) => (
                    <tr 
                      key={report.report_id || report._id || index}
                      className="hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => handleReportClick(report)}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-lg">
                            <FileText className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-white group-hover:text-[#1E90FF] transition-colors">
                              {report.report_id?.slice(-8) || "N/A"}
                            </p>
                            <p className="text-xs text-[#CBD5E1]">
                              MRI Scan Report
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-[#2DD4BF] to-[#1E90FF] rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              {report.patient_name}
                            </p>
                            <p className="text-xs text-[#CBD5E1]">
                              {report.patient_age} • {report.patient_gender}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-[#D9F42E] to-[#2DD4BF] rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-[#050726]">
                              {getDoctorInitials(report.doctor_name)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              {report.doctor_name}
                            </p>
                            <p className="text-xs text-[#CBD5E1]">
                              {report.doctor_email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-white">{formatDate(report.created_at)}</p>
                        <p className="text-xs text-[#CBD5E1]">
                          {formatTime(report.created_at)}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(report.status)}`}></div>
                          {getStatusDisplay(report.status)}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReportClick(report);
                          }}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors flex items-center gap-2 text-sm"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {sortedReports.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-white/10">
              <div className="text-sm text-[#CBD5E1]">
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, sortedReports.length)} of {sortedReports.length} reports
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1.5 rounded-lg transition-colors ${
                        currentPage === pageNum
                          ? 'bg-[#1E90FF] text-white'
                          : 'bg-white/5 hover:bg-white/10 text-white'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Report Detail Modal */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#050726] rounded-2xl border border-white/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">Report Details</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#CBD5E1] hover:text-white"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm text-[#CBD5E1] mb-1">Report ID</h3>
                    <p className="text-white font-medium">{selectedReport.report_id || "N/A"}</p>
                  </div>
                  <div>
                    <h3 className="text-sm text-[#CBD5E1] mb-1">Patient Information</h3>
                    <p className="text-white">{selectedReport.patient_name || "Unknown Patient"}</p>
                    <p className="text-sm text-[#CBD5E1]">
                      {selectedReport.patient_age} • {selectedReport.patient_gender}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm text-[#CBD5E1] mb-1">Doctor</h3>
                    <p className="text-white">{selectedReport.doctor_name}</p>
                    <p className="text-sm text-[#CBD5E1]">{selectedReport.doctor_email}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm text-[#CBD5E1] mb-1">Date & Time</h3>
                    <p className="text-white">{formatDate(selectedReport.created_at)}</p>
                    <p className="text-sm text-[#CBD5E1]">
                      {formatTime(selectedReport.created_at)}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm text-[#CBD5E1] mb-1">Status</h3>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedReport.status)}`}>
                      <div className={`w-2 h-2 rounded-full ${getStatusDotColor(selectedReport.status)}`}></div>
                      {getStatusDisplay(selectedReport.status)}
                    </span>
                  </div>
                  {selectedReport.mri_image_path && (
                    <div>
                      <h3 className="text-sm text-[#CBD5E1] mb-1">MRI File</h3>
                      <p className="text-white text-sm truncate">{selectedReport.mri_image_path.split('/').pop()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <h3 className="text-lg font-bold text-white mb-4">Report Content</h3>
              
              <div className="space-y-6">
                {/* AI Analysis Findings */}
                <div>
                  <h4 className="text-sm text-[#CBD5E1] mb-2 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    AI Analysis Findings
                  </h4>
                  <div className="bg-white/5 p-4 rounded-lg">
                    {renderFindings(selectedReport.findings_object || selectedReport.findings)}
                  </div>
                </div>
                
                {selectedReport.generated_report && (
                  <div>
                    <h4 className="text-sm text-[#CBD5E1] mb-2">Generated Medical Report</h4>
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="text-white whitespace-pre-wrap">{selectedReport.generated_report}</div>
                    </div>
                  </div>
                )}
                
                {selectedReport.diagnosis && !selectedReport.generated_report && (
                  <div>
                    <h4 className="text-sm text-[#CBD5E1] mb-2">Diagnosis</h4>
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="text-white whitespace-pre-wrap">{selectedReport.diagnosis}</div>
                    </div>
                  </div>
                )}
                
                {selectedReport.recommendations && !selectedReport.generated_report && (
                  <div>
                    <h4 className="text-sm text-[#CBD5E1] mb-2">Recommendations</h4>
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="text-white whitespace-pre-wrap">{selectedReport.recommendations}</div>
                    </div>
                  </div>
                )}
                
                {/* Technical Details */}
                <div>
                  <h4 className="text-sm text-[#CBD5E1] mb-2">Technical Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedReport.file_type && (
                      <div className="bg-white/5 p-3 rounded-lg">
                        <h5 className="text-xs text-[#CBD5E1] mb-1">File Type</h5>
                        <div className="text-white">{selectedReport.file_type}</div>
                      </div>
                    )}
                    {selectedReport.modality && (
                      <div className="bg-white/5 p-3 rounded-lg">
                        <h5 className="text-xs text-[#CBD5E1] mb-1">Modality</h5>
                        <div className="text-white">{selectedReport.modality}</div>
                      </div>
                    )}
                    {selectedReport.model_info && (
                      <div className="bg-white/5 p-3 rounded-lg">
                        <h5 className="text-xs text-[#CBD5E1] mb-1">AI Model</h5>
                        <div className="text-white text-sm">{selectedReport.model_info}</div>
                      </div>
                    )}
                    {selectedReport.analysis_timestamp && (
                      <div className="bg-white/5 p-3 rounded-lg">
                        <h5 className="text-xs text-[#CBD5E1] mb-1">Analysis Timestamp</h5>
                        <div className="text-white text-sm">{new Date(selectedReport.analysis_timestamp).toLocaleString()}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/10 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
                {/* <button
                  onClick={() => {
                    // Create a downloadable report
                    const reportData = {
                      patient: selectedReport.patient_name,
                      doctor: selectedReport.doctor_name,
                      date: formatDate(selectedReport.created_at),
                      time: formatTime(selectedReport.created_at),
                      findings: selectedReport.findings,
                      generated_report: selectedReport.generated_report,
                      diagnosis: selectedReport.diagnosis,
                      recommendations: selectedReport.recommendations
                    };
                    
                    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `report_${selectedReport.report_id || Date.now()}.json`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    
                    toast.success("Report downloaded successfully");
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white rounded-lg hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all"
                >
                  Download Report
                </button> */}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportDetails;