import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { adminAPI } from "../../services/api";
import {
  ArrowLeft,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  ChevronRight,
  Users,
  Shield,
  Mail,
  Phone,
  MapPin,
  Activity,
  Calendar,
  AlertCircle,
  Save,
  X,
  Key,
  Brain,
  Stethoscope,
  FileText,
  User,
  Database,
  Cpu,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";

const DoctorDetails = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [newDoctor, setNewDoctor] = useState({
    doctor_name: "",
    email: "",
    password: "",
    specialization: "",
    practice_in: "",
    mobile: "",
    profile_image: "",
    is_active: true,
  });

  const [editDoctor, setEditDoctor] = useState({
    doctor_name: "",
    email: "",
    password: "",
    specialization: "",
    practice_in: "",
    mobile: "",
    profile_image: "",
    is_active: true,
  });

  useEffect(() => {
    loadDoctors();
  }, []);

  // Reset newDoctor when opening the create form
  const handleOpenCreateForm = () => {
    setNewDoctor({
      doctor_name: "",
      email: "",
      password: "",
      specialization: "",
      practice_in: "",
      mobile: "",
      profile_image: "",
      is_active: true,
    });
    setShowCreateForm(true);
  };

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const doctorsData = await adminAPI.getAllDoctors();
      // Sort by creation date (newest first)
      const sortedDoctors = Array.isArray(doctorsData) 
        ? doctorsData.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        : [];
      setDoctors(sortedDoctors);
    } catch (error) {
      console.error("Error loading doctors:", error);
      toast.error("Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    try {
      const createdDoctor = await adminAPI.createDoctor(newDoctor);
      toast.success("Doctor created successfully");
      setShowCreateForm(false);
      setNewDoctor({
        doctor_name: "",
        email: "",
        password: "",
        specialization: "",
        practice_in: "",
        mobile: "",
        profile_image: "",
        is_active: true,
      });
      loadDoctors();
      setSelectedDoctor(createdDoctor);
    } catch (error) {
      console.error("Create doctor error:", error);
      toast.error(error.detail || error.message || "Failed to create doctor");
    }
  };

  const handleDeleteDoctor = async () => {
    if (!doctorToDelete) return;
    
    try {
      await adminAPI.deleteDoctor(doctorToDelete._id);
      toast.success("Doctor deleted successfully");
      setShowDeleteConfirm(false);
      setDoctorToDelete(null);
      
      if (selectedDoctor && selectedDoctor._id === doctorToDelete._id) {
        setSelectedDoctor(null);
      }
      
      loadDoctors();
    } catch (error) {
      console.error("Delete doctor error:", error);
      toast.error(error.detail || error.message || "Failed to delete doctor");
    }
  };

  const handleUpdateDoctor = async (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    
    try {
      // Prepare update data - only include fields that have changed
      const updateData = {};
      if (editDoctor.doctor_name && editDoctor.doctor_name !== selectedDoctor.doctor_name) {
        updateData.doctor_name = editDoctor.doctor_name;
      }
      if (editDoctor.email && editDoctor.email !== selectedDoctor.email) {
        updateData.email = editDoctor.email;
      }
      if (editDoctor.specialization && editDoctor.specialization !== selectedDoctor.specialization) {
        updateData.specialization = editDoctor.specialization;
      }
      if (editDoctor.practice_in && editDoctor.practice_in !== selectedDoctor.practice_in) {
        updateData.practice_in = editDoctor.practice_in;
      }
      if (editDoctor.mobile && editDoctor.mobile !== selectedDoctor.mobile) {
        updateData.mobile = editDoctor.mobile;
      }
      if (editDoctor.profile_image !== selectedDoctor.profile_image) {
        updateData.profile_image = editDoctor.profile_image;
      }
      if (editDoctor.is_active !== selectedDoctor.is_active) {
        updateData.is_active = editDoctor.is_active;
      }
      if (editDoctor.password) {
        updateData.password = editDoctor.password;
      }
      
      if (Object.keys(updateData).length === 0) {
        toast.error("No changes made");
        return;
      }
      
      const updatedDoctor = await adminAPI.updateDoctor(selectedDoctor._id, updateData);
      toast.success("Doctor updated successfully");
      setShowEditForm(false);
      loadDoctors();
      setSelectedDoctor(updatedDoctor);
    } catch (error) {
      console.error("Update doctor error:", error);
      toast.error(error.detail || error.message || "Failed to update doctor");
    }
  };

  const handleStatusToggle = async (doctorId, currentStatus) => {
    try {
      await adminAPI.updateDoctorStatus(doctorId, !currentStatus);
      toast.success(`Doctor ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      loadDoctors();
      
      // Update selected doctor if it's the one being toggled
      if (selectedDoctor && selectedDoctor._id === doctorId) {
        setSelectedDoctor(prev => ({
          ...prev,
          is_active: !currentStatus
        }));
      }
    } catch (error) {
      console.error("Toggle status error:", error);
      toast.error(error.detail || error.message || "Failed to update status");
    }
  };

  const openEditForm = (doctor) => {
    setEditDoctor({
      doctor_name: doctor.doctor_name,
      email: doctor.email,
      password: "",
      specialization: doctor.specialization,
      practice_in: doctor.practice_in,
      mobile: doctor.mobile,
      profile_image: doctor.profile_image || "",
      is_active: doctor.is_active,
    });
    setShowEditForm(true);
  };

  const filteredDoctors = doctors.filter(doctor => {
    return doctor.doctor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
           doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050726] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D9F42E]"></div>
          <p className="text-[#CBD5E1]">Loading doctors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050726]">
      {/* Top Navigation - Same as Dashboard */}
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
                className="flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
              >
                <Activity className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              <button
                onClick={() => navigate("/admin/doctors")}
                className="flex items-center gap-2 text-[#D9F42E] hover:text-[#D9F42E]/80 transition-colors"
              >
                <Stethoscope className="w-4 h-4" />
                <span className="font-medium">Doctors</span>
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
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Medical Professionals
              </h2>
              <p className="text-[#CBD5E1]">
                Manage all registered doctors in the system
              </p>
            </div>
            <button
              onClick={handleOpenCreateForm}
              className="px-6 py-3 bg-gradient-to-r from-[#D9F42E] to-[#b3e226] text-[#050726] font-semibold rounded-xl hover:shadow-lg hover:shadow-[#D9F42E]/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Doctor
            </button>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#CBD5E1]" />
              <input
                type="text"
                placeholder="Search doctors by name, email, or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* All Doctors Table */}
          <div className="lg:col-span-2">
            <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-6">
                All Doctors ({filteredDoctors.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-[#CBD5E1] border-b border-white/10">
                      <th className="pb-3 font-medium">Doctor</th>
                      <th className="pb-3 font-medium">Specialization</th>
                      <th className="pb-3 font-medium">Contact</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredDoctors.map((doctor) => (
                      <tr
                        key={doctor._id}
                        className={`hover:bg-white/5 transition-colors ${
                          selectedDoctor?._id === doctor._id ? "bg-white/10" : ""
                        }`}
                        onClick={() => setSelectedDoctor(doctor)}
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
                                {doctor.doctor_name}
                              </p>
                              <p className="text-sm text-[#CBD5E1]">
                                {doctor.practice_in}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-[#1E90FF] rounded-full"></div>
                            <span className="text-white">{doctor.specialization}</span>
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="space-y-1">
                            <p className="text-sm text-white">{doctor.email}</p>
                            <p className="text-xs text-[#CBD5E1]">{doctor.mobile}</p>
                          </div>
                        </td>
                        <td className="py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusToggle(doctor._id, doctor.is_active);
                            }}
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-colors ${
                              doctor.is_active
                                ? "bg-[#2DD4BF]/10 text-[#2DD4BF] hover:bg-[#2DD4BF]/20"
                                : "bg-[#F3B6C6]/10 text-[#F3B6C6] hover:bg-[#F3B6C6]/20"
                            }`}
                          >
                            <div
                              className={`w-2 h-2 rounded-full ${
                                doctor.is_active ? "bg-[#2DD4BF]" : "bg-[#F3B6C6]"
                              }`}
                            ></div>
                            {doctor.is_active ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white"
                              title="Edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDoctor(doctor);
                                openEditForm(doctor);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#F3B6C6]"
                              title="Delete"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDoctorToDelete(doctor);
                                setShowDeleteConfirm(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Doctor Details Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              {selectedDoctor ? (
                <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-white">
                      Doctor Details
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditForm(selectedDoctor)}
                        className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedDoctor(null)}
                        className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-full mb-4">
                      <span className="font-bold text-2xl text-white">
                        {(selectedDoctor.doctor_name || "D")[0]}
                      </span>
                    </div>
                    <h4 className="text-xl font-bold text-white mb-2">
                      {selectedDoctor.doctor_name}
                    </h4>
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <button
                        onClick={() => handleStatusToggle(selectedDoctor._id, selectedDoctor.is_active)}
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-colors ${
                          selectedDoctor.is_active
                            ? "bg-[#2DD4BF]/10 text-[#2DD4BF] hover:bg-[#2DD4BF]/20"
                            : "bg-[#F3B6C6]/10 text-[#F3B6C6] hover:bg-[#F3B6C6]/20"
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            selectedDoctor.is_active ? "bg-[#2DD4BF]" : "bg-[#F3B6C6]"
                          }`}
                        ></div>
                        {selectedDoctor.is_active ? "Active" : "Inactive"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded-lg">
                        <Mail className="w-4 h-4 text-[#CBD5E1]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#CBD5E1]">Email</p>
                        <p className="text-white">{selectedDoctor.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded-lg">
                        <Phone className="w-4 h-4 text-[#CBD5E1]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#CBD5E1]">Mobile</p>
                        <p className="text-white">{selectedDoctor.mobile}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded-lg">
                        <Activity className="w-4 h-4 text-[#CBD5E1]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#CBD5E1]">Specialization</p>
                        <p className="text-white">{selectedDoctor.specialization}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded-lg">
                        <MapPin className="w-4 h-4 text-[#CBD5E1]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#CBD5E1]">Practice</p>
                        <p className="text-white">{selectedDoctor.practice_in}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded-lg">
                        <Calendar className="w-4 h-4 text-[#CBD5E1]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#CBD5E1]">Joined</p>
                        <p className="text-white">
                          {new Date(selectedDoctor.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {selectedDoctor.doc_id && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/5 rounded-lg">
                          <Key className="w-4 h-4 text-[#CBD5E1]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#CBD5E1]">Doctor ID</p>
                          <p className="text-white">{selectedDoctor.doc_id}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => openEditForm(selectedDoctor)}
                      className="flex-1 py-2.5 bg-[#1E90FF]/10 hover:bg-[#1E90FF]/20 text-[#1E90FF] rounded-xl font-medium transition-all"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setDoctorToDelete(selectedDoctor);
                        setShowDeleteConfirm(true);
                      }}
                      className="flex-1 py-2.5 bg-[#F3B6C6]/10 hover:bg-[#F3B6C6]/20 text-[#F3B6C6] rounded-xl font-medium transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#1F3C88]/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
                  <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 mb-4">
                      <Users className="w-8 h-8 text-[#CBD5E1]" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                      Select a Doctor
                    </h3>
                    <p className="text-[#CBD5E1] mb-6">
                      Click on any doctor from the list to view detailed information
                    </p>
                    <button
                      onClick={handleOpenCreateForm}
                      className="px-6 py-3 bg-gradient-to-r from-[#D9F42E] to-[#b3e226] text-[#050726] font-semibold rounded-xl hover:shadow-lg hover:shadow-[#D9F42E]/20 transition-all"
                    >
                      Add New Doctor
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Doctor Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1F3C88] border border-white/10 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Create New Doctor</h3>
              <button
                onClick={() => setShowCreateForm(false)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateDoctor} className="space-y-4" autoComplete="off">
              <div>
                <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={newDoctor.doctor_name}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, doctor_name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                  placeholder="Dr. John Smith"
                  required
                  autoComplete="off"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newDoctor.email}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, email: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                  placeholder="doctor@hospital.com"
                  required
                  autoComplete="off"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={newDoctor.password}
                    onChange={(e) =>
                      setNewDoctor({ ...newDoctor, password: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Mobile *
                  </label>
                  <input
                    type="tel"
                    value={newDoctor.mobile}
                    onChange={(e) =>
                      setNewDoctor({ ...newDoctor, mobile: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                    placeholder="077 123 4567"
                    maxLength={10}
                    required
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Specialization *
                  </label>
                  <input
                    type="text"
                    value={newDoctor.specialization}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        specialization: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                    placeholder="Neurology"
                    required
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Practice *
                  </label>
                  <input
                    type="text"
                    value={newDoctor.practice_in}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        practice_in: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                    placeholder="New York Medical Center"
                    required
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={newDoctor.is_active}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, is_active: e.target.checked })
                  }
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-[#D9F42E] focus:ring-[#D9F42E]"
                />
                <label htmlFor="is_active" className="text-sm text-[#CBD5E1]">
                  Activate account immediately
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-[#D9F42E] to-[#b3e226] text-[#050726] font-semibold rounded-xl hover:shadow-lg hover:shadow-[#D9F42E]/20 transition-all"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Doctor Modal */}
      {showEditForm && selectedDoctor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1F3C88] border border-white/10 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Edit Doctor</h3>
              <button
                onClick={() => setShowEditForm(false)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateDoctor} className="space-y-4" autoComplete="off">
              <div>
                <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editDoctor.doctor_name}
                  onChange={(e) =>
                    setEditDoctor({ ...editDoctor, doctor_name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                  placeholder="Dr. John Smith"
                  autoComplete="off"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editDoctor.email}
                  onChange={(e) =>
                    setEditDoctor({ ...editDoctor, email: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                  placeholder="doctor@hospital.com"
                  autoComplete="off"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                  New Password (Optional)
                </label>
                <input
                  type="password"
                  value={editDoctor.password}
                  onChange={(e) =>
                    setEditDoctor({ ...editDoctor, password: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                  placeholder="Leave blank to keep current password"
                  autoComplete="new-password"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Mobile
                  </label>
                  <input
                    type="tel"
                    value={editDoctor.mobile}
                    onChange={(e) =>
                      setEditDoctor({ ...editDoctor, mobile: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                    placeholder="077 123 4567"
                    maxLength={10}
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={editDoctor.specialization}
                    onChange={(e) =>
                      setEditDoctor({
                        ...editDoctor,
                        specialization: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                    placeholder="Neurology"
                    autoComplete="off"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#CBD5E1] mb-2">
                  Practice
                </label>
                <input
                  type="text"
                  value={editDoctor.practice_in}
                  onChange={(e) =>
                    setEditDoctor({
                      ...editDoctor,
                      practice_in: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#D9F42E] placeholder:text-[#CBD5E1]/50"
                  placeholder="New York Medical Center"
                  autoComplete="off"
                />
              </div>

              <div className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  checked={editDoctor.is_active}
                  onChange={(e) =>
                    setEditDoctor({ ...editDoctor, is_active: e.target.checked })
                  }
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-[#D9F42E] focus:ring-[#D9F42E]"
                />
                <label htmlFor="edit_is_active" className="text-sm text-[#CBD5E1]">
                  Active Account
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditForm(false)}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && doctorToDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1F3C88] border border-white/10 rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-[#F3B6C6]/10 rounded-lg">
                <AlertCircle className="w-6 h-6 text-[#F3B6C6]" />
              </div>
              <h3 className="text-xl font-bold text-white">Delete Doctor</h3>
            </div>

            <p className="text-[#CBD5E1] mb-6">
              Are you sure you want to delete{" "}
              <span className="text-white font-semibold">
                {doctorToDelete.doctor_name}
              </span>
              ? This action cannot be undone and all associated data will be permanently removed.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleDeleteDoctor}
                className="flex-1 py-3 bg-gradient-to-r from-[#F3B6C6] to-[#e2a0b6] text-[#050726] font-semibold rounded-xl hover:shadow-lg hover:shadow-[#F3B6C6]/20 transition-all"
              >
                Delete Doctor
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDoctorToDelete(null);
                }}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDetails;