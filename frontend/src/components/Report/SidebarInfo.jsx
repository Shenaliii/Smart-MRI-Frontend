// pages/doctor/components/SidebarInfo.jsx
import React from "react";
import { AlertCircle, UserPlus, Shield, CheckCircle, FileText, Eye } from "lucide-react";

const SidebarInfo = ({
  showPatientNotFound,
  patientId,
  handleRegisterNewPatient,
  setShowPatientNotFound,
  user,
  patientData,
  currentStep,
  calculateAge,
  savedReportId,
  formData,
  handleViewReport,
  profile // Add profile prop to receive profile data
}) => {
  
  // Function to extract doctor name using the same logic as Dashboard.jsx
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

  // Function to capitalize first letter of each word in the name
  const formatDoctorName = (name) => {
    if (!name) return "Doctor";
    
    // Capitalize first letter of each word
    return name
      .split(' ')
      .map(word => {
        if (word.toLowerCase() === 'dr.' || word.toLowerCase() === 'dr') {
          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  };

  // Get formatted doctor name with proper capitalization
  const getFormattedDoctorName = () => {
    const rawName = getDoctorName();
    return formatDoctorName(rawName);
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

  // Extract just the first name from "Dr. Tashii" format with proper capitalization
  const getFirstName = () => {
    const fullName = getFormattedDoctorName();
    if (!fullName) return "Doctor";
    
    // Remove "Dr. " prefix if present
    const nameWithoutTitle = fullName.replace(/^Dr\.\s*/i, '');
    
    // Get first name (first word)
    const firstName = nameWithoutTitle.split(' ')[0];
    
    // Ensure first letter is capitalized
    return firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase() || "Doctor";
  };

  return (
    <div className="space-y-6">
      {/* Doctor Profile Card */}
      <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-full flex items-center justify-center">
            <span className="font-bold text-lg text-white">
              {getFormattedDoctorName()[0] || "D"}
            </span>
          </div>
          <div>
            <h3 className="font-semibold">{getFormattedDoctorName()}</h3>
            <p className="text-sm text-secondary-text">{getSpecialization()}</p>
          </div>
        </div>
      </div>

      {/* Patient Not Found Dialog */}
      {showPatientNotFound && (
        <div className="bg-panel-bg/60 backdrop-blur-sm rounded-2xl border border-[#F3B6C6]/20 p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-[#F3B6C6]" />
            <h3 className="font-semibold">Patient Not Found</h3>
          </div>
          <p className="text-sm text-secondary-text mb-4">
            No patient found with ID:{" "}
            <span className="font-mono">{patientId}</span>
          </p>
          <div className="space-y-3">
            <p className="text-sm">
              Please check if the ID is correct or register this as a new
              patient.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPatientNotFound(false)}
                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors text-sm"
              >
                Re-check ID
              </button>
              <button
                onClick={handleRegisterNewPatient}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-[#F3B6C6] to-[#FF9E9E] text-primary-bg font-semibold rounded-lg hover:shadow-lg hover:shadow-[#F3B6C6]/20 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <UserPlus className="w-4 h-4" />
                Register Patient
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Info Panel */}
      <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <h3 className="font-medium mb-4">Report Generation Guide</h3>
        <ul className="space-y-3 text-sm">
          <li className="flex items-start gap-2">
            <div className="w-2 h-2 bg-accent rounded-full mt-1.5"></div>
            <span>Enter Patient ID to auto-load existing patient data</span>
          </li>
          <li className="flex items-start gap-2">
            <div className="w-2 h-2 bg-accent rounded-full mt-1.5"></div>
            <span>
              For new patients, Get registered from the "Patient Registration"
            </span>
          </li>
          <li className="flex items-start gap-2">
            <div className="w-2 h-2 bg-accent rounded-full mt-1.5"></div>
            <span>Upload .dcm (DICOM) files for best 3D analysis</span>
          </li>
          <li className="flex items-start gap-2">
            <div className="w-2 h-2 bg-accent rounded-full mt-1.5"></div>
            <span>AI analysis typically takes 30-60 seconds</span>
          </li>
          <li className="flex items-start gap-2">
            <div className="w-2 h-2 bg-accent rounded-full mt-1.5"></div>
            <span>
              Save reports to access them later in the reports section
            </span>
          </li>
        </ul>
      </div>

      {/* System Status */}
      <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-accent" />
          <h3 className="font-medium">Security & Compliance</h3>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-secondary-text">HIPAA Compliant</span>
            <span className="text-[#2DD4BF]">✓ Active</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-secondary-text">Data Encryption</span>
            <span className="text-[#2DD4BF]">AES-256</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-secondary-text">Session</span>
            <span className="text-accent">
              Doctor: {getFormattedDoctorName()}
            </span>
          </div>
        </div>
      </div>

      {/* Current Patient Summary */}
      {patientData && currentStep === 1 && (
        <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-accent/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-accent" />
            <h3 className="font-medium">Patient Loaded</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-secondary-text">Patient ID:</span>
              <span className="font-mono">{patientData.patient_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Name:</span>
              <span>{patientData.full_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Age/Gender:</span>
              <span>
                {calculateAge(patientData.date_of_birth)} /{" "}
                {patientData.gender}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Medical History:</span>
              <span className="text-right max-w-[60%] truncate">
                {patientData.medical_History || "None provided"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Report Status */}
      {savedReportId && (
        <div className="bg-[#2DD4BF]/10 backdrop-blur-sm rounded-2xl border border-[#2DD4BF]/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-[#2DD4BF]" />
            <h3 className="font-medium">Report Status</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-secondary-text">Report ID:</span>
              <span className="font-mono">{savedReportId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Status:</span>
              <span className="text-[#2DD4BF]">✓ Saved</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Patient:</span>
              <span className="text-right max-w-[60%] truncate">
                {formData.full_name}
              </span>
            </div>
            <button
              onClick={handleViewReport}
              className="w-full mt-4 px-4 py-2 bg-[#2DD4BF] hover:bg-[#2DD4BF]/80 text-primary-bg font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4" />
              View Full Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SidebarInfo;