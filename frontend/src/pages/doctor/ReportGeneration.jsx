// pages/doctor/ReportGeneration.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { doctorAPI } from "../../services/api";
import {
  ArrowLeft,
  Brain,
  User,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2,
  Search,
  UserPlus,
  ChevronRight,
  Shield,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";

// Import Components
import PatientSearchSection from "../../components/Report/PatientSearchSection";
import PatientFormSection from "../../components/Report/PatientFormSection";
import FileUploadSection from "../../components/Report/FileUploadSection";
import AnalysisSection from "../../components/Report/AnalysisSection";
import ReportCompleteSection from "../../components/Report/ReportCompleteSection";
import SidebarInfo from "../../components/Report/SidebarInfo";
import ProgressSteps from "../../components/Report/ProgressSteps";

const ReportGeneration = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Patient data state
  const [patientId, setPatientId] = useState("");
  const [patientData, setPatientData] = useState(null);
  const [isLoadingPatient, setIsLoadingPatient] = useState(false);
  const [showPatientNotFound, setShowPatientNotFound] = useState(false);
  const [availablePatientIds, setAvailablePatientIds] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    patient_id: "",
    full_name: "",
    date_of_birth: "",
    gender: "",
    bloodGroup: "",
    mobile: "",
    email: "",
    address: "",
    guardian_name: "",
    guardian_mobile_Number: "",
    medical_History: "",
  });

  // File upload state
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Report generation state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [reportPreview, setReportPreview] = useState(null);
  const [reportId, setReportId] = useState(null);
  const [savedReportId, setSavedReportId] = useState(null);
  const [isSavingReport, setIsSavingReport] = useState(false);

  // Current step
  const [currentStep, setCurrentStep] = useState(1); // 1: Patient, 2: Upload, 3: Analyze, 4: Complete

  // Initialize available patient IDs
  useEffect(() => {
    fetchAvailablePatients();
  }, []);

  const fetchAvailablePatients = async () => {
    try {
      const response = await doctorAPI.getPatients();
      if (response && response.patients) {
        const ids = response.patients.map((p) => p.patient_id);
        setAvailablePatientIds(ids);
      }
    } catch (error) {
      console.error("Failed to fetch patients:", error);
    }
  };

  const handlePatientIdChange = (e) => {
    const value = e.target.value.trim();
    setPatientId(value);
    
    // Clear previous patient data when ID changes
    if (patientData || formData.patient_id) {
      resetFormData();
    }
  };

  const handleSearchPatient = async () => {
    if (!patientId.trim()) {
      toast.error("Please enter a Patient ID");
      return;
    }

    try {
      setIsLoadingPatient(true);
      const patient = await doctorAPI.getPatientById(patientId.trim());

      if (patient) {
        // Patient found - load data
        setPatientData(patient);
        setFormData({
          patient_id: patient.patient_id,
          full_name: patient.full_name,
          date_of_birth: patient.date_of_birth,
          gender: patient.gender,
          bloodGroup: patient.bloodGroup,
          mobile: patient.mobile,
          email: patient.email,
          address: patient.address,
          guardian_name: patient.guardian_name,
          guardian_mobile_Number: patient.guardian_mobile_Number,
          medical_History: patient.medical_History,
        });
        setShowPatientNotFound(false);
        toast.success("Patient loaded successfully!");
      } else {
        // Patient not found
        resetFormData();
        setPatientData(null);
        setShowPatientNotFound(true);
        toast.error("Patient not found. Please register as new patient.");
      }
    } catch (error) {
      console.error("Error loading patient:", error);
      resetFormData();
      setPatientData(null);
      setShowPatientNotFound(true);
    } finally {
      setIsLoadingPatient(false);
    }
  };

  const resetFormData = () => {
    setFormData({
      patient_id: "",
      full_name: "",
      date_of_birth: "",
      gender: "",
      bloodGroup: "",
      mobile: "",
      email: "",
      address: "",
      guardian_name: "",
      guardian_mobile_Number: "",
      medical_History: "",
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileUpload = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    // Check file extension
    const fileExtension = selectedFile.name.toLowerCase().split(".").pop();
    const allowedExtensions = ["dcm", "dicom", "jpg", "jpeg", "png"];

    if (!allowedExtensions.includes(fileExtension)) {
      toast.error("Please upload a .dcm (DICOM) or image file");
      return;
    }

    // Check file size (max 50MB)
    if (selectedFile.size > 50 * 1024 * 1024) {
      toast.error("File size must be less than 50MB");
      return;
    }

    setFile(selectedFile);

    // Create preview for images
    if (["jpg", "jpeg", "png"].includes(fileExtension)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFilePreview(e.target.result);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setFilePreview(null);
    }

    toast.success("File selected successfully!");
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      // Validate patient data
      if (!patientData && !patientId) {
        toast.error("Please search for a patient or enter a Patient ID");
        return;
      }

      if (!formData.full_name || !formData.date_of_birth || !formData.gender || !formData.mobile) {
        toast.error("Please fill in all required patient fields");
        return;
      }

      // Ensure patient_id is set
      if (!formData.patient_id) {
        setFormData(prev => ({
          ...prev,
          patient_id: patientId || `PAT${Date.now()}`
        }));
      }

      setCurrentStep(2);
    } else if (currentStep === 2) {
      // Validate file upload
      if (!file) {
        toast.error("Please upload an MRI scan file");
        return;
      }

      setCurrentStep(3);
      startAnalysis();
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    // Simulate analysis progress
    const progressInterval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 50);

    try {
      // Prepare form data for API
      const formDataToSend = new FormData();
      formDataToSend.append("patient_id", formData.patient_id);
      formDataToSend.append("mri_file", file);
      
      // Add patient data
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Call preview endpoint
      const previewResponse = await doctorAPI.previewReport(formDataToSend);

      clearInterval(progressInterval);
      setAnalysisProgress(100);

      // Show success for 1 second
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setReportPreview(previewResponse);
      setCurrentStep(4);
      setAnalysisComplete(true);
      setIsAnalyzing(false);
      
      // If the API returns a report ID, set it
      if (previewResponse.report_id) {
        setReportId(previewResponse.report_id);
      }
      
      toast.success("Analysis complete! Review and save the report.");
    } catch (error) {
      console.error("Analysis failed:", error);
      toast.error("Analysis failed. Please try again.");
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setCurrentStep(2);
    }
  };

  const handleSaveReport = async () => {
    try {
      setIsSavingReport(true);

      const formDataToSend = new FormData();
      formDataToSend.append("patient_id", formData.patient_id);
      formDataToSend.append("mri_file", file);
      
      // Add patient data
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await doctorAPI.saveReport(formDataToSend);

      if (response.report_id) {
        setSavedReportId(response.report_id);
        setReportId(response.report_id);
        toast.success("Report saved successfully!");
      }
    } catch (error) {
      console.error("Save failed:", error);
      toast.error("Failed to save report");
    } finally {
      setIsSavingReport(false);
    }
  };

  const handleViewReport = () => {
    if (reportId) {
      navigate(`/doctor/reports/${reportId}`);
    } else {
      toast.error("Report not saved yet. Please save first.");
    }
  };

  const resetForm = () => {
    setPatientId("");
    setPatientData(null);
    resetFormData();
    setFile(null);
    setFilePreview(null);
    setReportPreview(null);
    setAnalysisComplete(false);
    setReportId(null);
    setSavedReportId(null);
    setShowPatientNotFound(false);
    setCurrentStep(1);
  };

  const handleRegisterNewPatient = () => {
    navigate("/doctor/new-patient");
  };

  const calculateAge = (dob) => {
    if (!dob) return "N/A";

    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  return (
    <div className="min-h-screen bg-primary-bg p-6">
      {/* Back Navigation */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/doctor/dashboard")}
          className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-gradient-to-br from-accent to-[#b3e226] rounded-xl">
            <Brain className="w-8 h-8 text-primary-bg" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Generate MRI Report</h1>
            <p className="text-secondary-text">
              AI-assisted brain tumor analysis and report generation
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <ProgressSteps currentStep={currentStep} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Step 1: Patient Information */}
          {currentStep === 1 && (
            <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-6">
                <User className="w-6 h-6 text-accent" />
                <h2 className="text-xl font-bold">Patient Information</h2>
              </div>

              <PatientSearchSection
                patientId={patientId}
                setPatientId={handlePatientIdChange}
                handleSearchPatient={handleSearchPatient}
                isLoadingPatient={isLoadingPatient}
                availablePatientIds={availablePatientIds}
              />

              {/* Patient Form */}
              <PatientFormSection
                formData={formData}
                handleFormChange={handleFormChange}
                patientData={patientData}
                calculateAge={calculateAge}
              />

              <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
                <button
                  onClick={handleNextStep}
                  className="px-8 py-3 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-semibold rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all flex items-center gap-2"
                >
                  Next: Upload Scan
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Upload Scan */}
          {currentStep === 2 && (
            <FileUploadSection
              formData={formData}
              calculateAge={calculateAge}
              file={file}
              filePreview={filePreview}
              handleFileUpload={handleFileUpload}
              setFile={setFile}
              setFilePreview={setFilePreview}
              handleBack={() => setCurrentStep(1)}
              handleNextStep={handleNextStep}
            />
          )}

          {/* Step 3: Analysis */}
          {currentStep === 3 && (
            <AnalysisSection
              analysisProgress={analysisProgress}
              isAnalyzing={isAnalyzing}
            />
          )}

          {/* Step 4: Report Complete */}
          {currentStep === 4 && reportPreview && (
            <ReportCompleteSection
              reportPreview={reportPreview}
              savedReportId={savedReportId}
              reportId={reportId}
              isSavingReport={isSavingReport}
              formData={formData}
              handleSaveReport={handleSaveReport}
              handleViewReport={handleViewReport}
              resetForm={resetForm}
              navigate={navigate}
            />
          )}
        </div>

        {/* Sidebar */}
        <SidebarInfo
          showPatientNotFound={showPatientNotFound}
          patientId={patientId}
          handleRegisterNewPatient={handleRegisterNewPatient}
          setShowPatientNotFound={setShowPatientNotFound}
          user={user}
          patientData={patientData}
          currentStep={currentStep}
          calculateAge={calculateAge}
          savedReportId={savedReportId}
          formData={formData}
          handleViewReport={handleViewReport}
        />
      </div>
    </div>
  );
};

export default ReportGeneration;