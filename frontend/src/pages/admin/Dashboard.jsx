import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { doctorAPI, adminAPI } from "../../services/api";
import {
  Brain,
  Users,
  Shield,
  Activity,
  TrendingUp,
  Cpu,
  Database,
  AlertTriangle,
  FileText,
  Stethoscope,
  User,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDoctors: 0,
    activeDoctors: 0,
    totalScans: 0, // Changed from hardcoded 847 to 0
    systemHealth: 99.8,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log("Loading admin data...");
      
      // Load doctors
      const doctorsData = await adminAPI.getAllDoctors();
      console.log("Doctors response:", doctorsData);
      
      const doctorsList = Array.isArray(doctorsData) ? doctorsData : [];
      
      // Sort by creation date (newest first) and take top 5
      const recentDoctors = [...doctorsList]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);
      
      setDoctors(recentDoctors);
      
      // Load reports count
      let reportsCount = 0;
      try {
        const reportsData = await doctorAPI.getMyReports();
        console.log("Reports response:", reportsData);
        
        // Handle different response formats
        if (Array.isArray(reportsData)) {
          reportsCount = reportsData.length;
        } else if (reportsData && Array.isArray(reportsData.reports)) {
          reportsCount = reportsData.reports.length;
        } else if (reportsData && reportsData.total !== undefined) {
          reportsCount = reportsData.total;
        } else if (reportsData && reportsData.count !== undefined) {
          reportsCount = reportsData.count;
        }
      } catch (reportError) {
        console.error("Error fetching reports:", reportError);
        toast.error("Could not load reports count");
      }
      
      setStats(prev => ({
        ...prev,
        totalDoctors: doctorsList.length,
        activeDoctors: doctorsList.filter((d) => d.is_active).length,
        totalScans: reportsCount,
      }));
      
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const navigateToDoctors = () => {
    navigate("/admin/doctors");
  };

  const systemLogs = [
    {
      id: 1,
      time: "10:23 AM",
      user: "Dr. Smith",
      action: "Uploaded MRI scan",
      status: "success",
    },
    {
      id: 2,
      time: "09:45 AM",
      user: "System",
      action: "AI model updated",
      status: "info",
    },
    {
      id: 3,
      time: "09:12 AM",
      user: "Dr. Johnson",
      action: "Generated report",
      status: "success",
    },
    {
      id: 4,
      time: "08:30 AM",
      user: "System",
      action: "Database backup",
      status: "warning",
    },
    {
      id: 5,
      time: "07:55 AM",
      user: "Admin",
      action: "User permission modified",
      status: "info",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050726] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D9F42E]"></div>
          <p className="text-[#CBD5E1]">Loading dashboard...</p>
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
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-[#CBD5E1] bg-clip-text text-transparent">
                  SmartMRI Admin Console
                </h1>
                <p className="text-xs text-[#CBD5E1]">
                  System Administration & Monitoring
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="flex items-center gap-2 text-[#D9F42E] hover:text-[#D9F42E]/80 transition-colors"
              >
                <Activity className="w-4 h-4" />
                <span className="font-medium">Dashboard</span>
              </button>
              <button
                onClick={navigateToDoctors}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Doctors</span>
              </button>
              <button
                onClick={() => navigate("/admin/reports")}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Reports</span>
              </button>
              <button
                onClick={() => navigate("/admin/patient")}
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Patients</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#D9F42E]/10 text-[#D9F42E] rounded-full">
                <Shield className="w-4 h-4" />
                <span>Admin Mode</span>
              </div>
              <div className="text-right">
                <p className="font-medium text-white">{user?.email || "Admin"}</p>
                <p className="text-xs text-[#CBD5E1]">
                  Super Administrator
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="ml-4 px-4 py-1.5 bg-white/5 hover:bg-white/10 text-sm rounded-lg transition-colors text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome Banner */}
        <div className="mb-8 relative overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1B3D] via-[#1E3A8A] to-[#2563EB]"></div>
          <div className="relative p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-3xl font-bold mb-2 text-white">
                  System Administration
                </h1>
                <p className="text-[#CBD5E1] mb-4">
                  Manage users, monitor system health, and configure settings
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-sm text-white">
                    <Database className="w-4 h-4 text-[#2DD4BF]" />
                    <span>Database: Online</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-sm text-white">
                    <Cpu className="w-4 h-4 text-[#1E90FF]" />
                    <span>AI Model: v1.0.0</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-sm text-white">
                    <Shield className="w-4 h-4 text-[#D9F42E]" />
                    <span>Security: Active</span>
                  </div>
                </div>
              </div>
              <button
                onClick={navigateToDoctors}
                className="px-6 py-3 bg-gradient-to-r from-[#D9F42E] to-[#b3e226] text-[#050726] font-semibold rounded-xl hover:shadow-lg hover:shadow-[#D9F42E]/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <Stethoscope className="w-5 h-5" />
                Manage Doctors
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#1F3C88]/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#1E90FF]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#1E90FF]/10 rounded-xl">
                <Users className="w-6 h-6 text-[#1E90FF]" />
              </div>
              <span className="text-sm text-[#CBD5E1]">Total</span>
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{stats.totalDoctors}</h3>
            <p className="text-[#CBD5E1]">Registered Doctors</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#CBD5E1]">
                  {stats.activeDoctors} active
                </span>
                <span className="text-[#2DD4BF]">↑ 3 this week</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1F3C88]/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#2DD4BF]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#2DD4BF]/10 rounded-xl">
                <Brain className="w-6 h-6 text-[#2DD4BF]" />
              </div>
              <span className="text-sm text-[#CBD5E1]">Total</span>
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{stats.totalScans}</h3>
            <p className="text-[#CBD5E1]">MRI Reports Generated</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-full bg-white/5 rounded-full h-2">
                  <div
                    className="bg-[#2DD4BF] h-2 rounded-full"
                    style={{ width: stats.totalScans > 0 ? "94%" : "0%" }}
                  ></div>
                </div>
                <span className="text-[#2DD4BF]">{stats.totalScans > 0 ? "94% success" : "No reports"}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1F3C88]/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#D9F42E]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#D9F42E]/10 rounded-xl">
                <TrendingUp className="w-6 h-6 text-[#D9F42E]" />
              </div>
              <span className="text-sm text-[#CBD5E1]">Real-time</span>
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{stats.systemHealth}%</h3>
            <p className="text-[#CBD5E1]">System Health</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#CBD5E1]">Uptime</span>
                <span className="text-[#D9F42E]">99.9%</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1F3C88]/40 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:border-[#F3B6C6]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#F3B6C6]/10 rounded-xl">
                <AlertTriangle className="w-6 h-6 text-[#F3B6C6]" />
              </div>
              <span className="text-sm text-[#CBD5E1]">Attention</span>
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">2</h3>
            <p className="text-[#CBD5E1]">Pending Issues</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#F3B6C6] rounded-full animate-pulse"></div>
                <span className="text-sm text-white">1 high priority</span>
              </div>
            </div>
          </div>
        </div>

        {/* Doctors Management - Show only 5 recently created doctors */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Recent Doctors</h2>
                <button
                  onClick={navigateToDoctors}
                  className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors text-sm"
                >
                  View All Doctors
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                {doctors.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 mb-4">
                      <Users className="w-6 h-6 text-[#CBD5E1]" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">No Doctors Found</h3>
                    <p className="text-[#CBD5E1] mb-4">No doctors have been registered yet.</p>
                    <button
                      onClick={navigateToDoctors}
                      className="px-4 py-2 bg-gradient-to-r from-[#D9F42E] to-[#b3e226] text-[#050726] font-medium rounded-lg hover:shadow-lg hover:shadow-[#D9F42E]/20 transition-all"
                    >
                      Add First Doctor
                    </button>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-sm text-[#CBD5E1] border-b border-white/10">
                        <th className="pb-3 font-medium">Doctor</th>
                        <th className="pb-3 font-medium">Specialization</th>
                        <th className="pb-3 font-medium">Contact</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {doctors.map((doctor) => (
                        <tr
                          key={doctor.id || doctor._id}
                          className="hover:bg-white/5 transition-colors"
                        >
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-full flex items-center justify-center">
                                <span className="font-bold text-sm text-white">
                                  {(doctor.doctor_name || "D")[0]}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-white">
                                  {doctor.doctor_name || "Unnamed Doctor"}
                                </p>
                                <p className="text-sm text-[#CBD5E1]">
                                  {doctor.practice_in || "Not specified"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-[#1E90FF] rounded-full"></div>
                              <span className="text-white">{doctor.specialization || "General"}</span>
                            </div>
                          </td>
                          <td className="py-4">
                            <div className="space-y-1">
                              <p className="text-sm text-white">{doctor.email || "No email"}</p>
                              <p className="text-xs text-[#CBD5E1]">
                                {doctor.mobile || "No phone"}
                              </p>
                            </div>
                          </td>
                          <td className="py-4">
                            <div
                              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs ${
                                doctor.is_active !== false
                                  ? "bg-[#2DD4BF]/10 text-[#2DD4BF]"
                                  : "bg-[#F3B6C6]/10 text-[#F3B6C6]"
                              }`}
                            >
                              <div
                                className={`w-2 h-2 rounded-full ${
                                  doctor.is_active !== false
                                    ? "bg-[#2DD4BF]"
                                    : "bg-[#F3B6C6]"
                                }`}
                              ></div>
                              {doctor.is_active !== false ? "Active" : "Inactive"}
                            </div>
                          </td>
                          <td className="py-4">
                            <p className="text-sm text-[#CBD5E1]">
                              {doctor.created_at 
                                ? new Date(doctor.created_at).toLocaleDateString()
                                : "N/A"
                              }
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          {/* System Logs */}
          <div>
            <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6 mb-6">
              <h2 className="text-xl font-bold mb-6 text-white">System Activity</h2>
              <div className="space-y-4">
                {systemLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3">
                    <div
                      className={`mt-1 p-1 rounded ${
                        log.status === "success"
                          ? "bg-[#2DD4BF]/10"
                          : log.status === "warning"
                          ? "bg-[#F3B6C6]/10"
                          : "bg-[#1E90FF]/10"
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${
                          log.status === "success"
                            ? "bg-[#2DD4BF]"
                            : log.status === "warning"
                            ? "bg-[#F3B6C6]"
                            : "bg-[#1E90FF]"
                        }`}
                      ></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-white">{log.action}</p>
                      <div className="flex items-center gap-3 text-xs text-[#CBD5E1] mt-1">
                        <span>{log.time}</span>
                        <span>•</span>
                        <span>{log.user}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <h3 className="font-medium mb-4 text-white">Quick Statistics</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#CBD5E1]">Storage Usage</span>
                    <span className="text-[#1E90FF]">78%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2">
                    <div
                      className="bg-[#1E90FF] h-2 rounded-full"
                      style={{ width: "78%" }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#CBD5E1]">API Requests</span>
                    <span className="text-[#2DD4BF]">2.4k/h</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2">
                    <div
                      className="bg-[#2DD4BF] h-2 rounded-full"
                      style={{ width: "65%" }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#CBD5E1]">AI Processing</span>
                    <span className="text-[#D9F42E]">Optimal</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2">
                    <div
                      className="bg-[#D9F42E] h-2 rounded-full"
                      style={{ width: "92%" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
          <h2 className="text-xl font-bold mb-6 text-white">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={navigateToDoctors}
              className="bg-white/5 hover:bg-white/10 p-6 rounded-xl border border-white/10 transition-all text-left group"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-[#1E90FF]/10 rounded-lg">
                  <Stethoscope className="w-6 h-6 text-[#1E90FF]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Doctor Management</h3>
                  <p className="text-sm text-[#CBD5E1]">Add, edit, or remove doctors</p>
                </div>
              </div>
              <div className="text-xs text-[#CBD5E1] group-hover:text-white transition-colors">
                View all registered medical professionals →
              </div>
            </button>

            <button
              onClick={() => navigate("/admin/reports")}
              className="bg-white/5 hover:bg-white/10 p-6 rounded-xl border border-white/10 transition-all text-left group"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-[#2DD4BF]/10 rounded-lg">
                  <FileText className="w-6 h-6 text-[#2DD4BF]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">View Reports</h3>
                  <p className="text-sm text-[#CBD5E1]">Access system reports</p>
                </div>
              </div>
              <div className="text-xs text-[#CBD5E1] group-hover:text-white transition-colors">
                View all reports →
              </div>
            </button>

            <button
              onClick={() => navigate("/admin/patient")}
              className="bg-white/5 hover:bg-white/10 p-6 rounded-xl border border-white/10 transition-all text-left group"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-[#D9F42E]/10 rounded-lg">
                  <User className="w-6 h-6 text-[#D9F42E]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Patient Records</h3>
                  <p className="text-sm text-[#CBD5E1]">Manage patient data</p>
                </div>
              </div>
              <div className="text-xs text-[#CBD5E1] group-hover:text-white transition-colors">
                Access patient database →
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;