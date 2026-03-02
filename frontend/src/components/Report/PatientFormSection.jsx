// pages/doctor/components/PatientFormSection.jsx
import React from "react";

const PatientFormSection = ({ formData, patientData, calculateAge }) => {
  return (
    <>
      {patientData ? (
        <div className="mb-6 p-4 bg-accent/10 border border-accent/20 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium text-accent">
              ✓ Patient data loaded from database
            </span>
          </div>
          <p className="text-sm text-secondary-text">
            Patient ID: <span className="font-mono text-white">{patientData.patient_id}</span> • 
            Age: {calculateAge(patientData.date_of_birth)} years • 
            Gender: {patientData.gender}
          </p>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-[#F3B6C6]/10 border border-[#F3B6C6]/20 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium text-[#F3B6C6]">
              ⚠ No patient data loaded
            </span>
          </div>
          <p className="text-sm text-secondary-text">
            Enter a valid Patient ID to load patient information
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Full Name *
          </label>
          <input
            type="text"
            name="full_name"
            value={formData.full_name || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Date of Birth *
          </label>
          <input
            type="date"
            name="date_of_birth"
            value={formData.date_of_birth || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Gender *
          </label>
          <select
            name="gender"
            value={formData.gender || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
          >
            <option value="">Patient data not loaded</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Blood Group
          </label>
          <select
            name="bloodGroup"
            value={formData.bloodGroup || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
          >
            <option value="">Patient data not loaded</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Mobile Number *
          </label>
          <input
            type="tel"
            name="mobile"
            value={formData.mobile || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            Address
          </label>
          <input
            type="text"
            name="address"
            value={formData.address || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Guardian Name
          </label>
          <input
            type="text"
            name="guardian_name"
            value={formData.guardian_name || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Guardian Mobile
          </label>
          <input
            type="tel"
            name="guardian_mobile_Number"
            value={formData.guardian_mobile_Number || ""}
            readOnly
            disabled
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field
          </p>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            Medical History
          </label>
          <textarea
            name="medical_History"
            value={formData.medical_History || ""}
            readOnly
            disabled
            rows="3"
            className="w-full px-4 py-3 bg-white/2 border border-white/5 rounded-xl text-secondary-text cursor-not-allowed"
            placeholder="Patient data not loaded"
          />
          <p className="text-xs text-secondary-text mt-1">
            Read-only field. Data displayed from patient database.
          </p>
        </div>
      </div>

      <div className="mt-6 p-4 bg-panel-bg/40 border border-white/10 rounded-xl">
        <p className="text-sm text-secondary-text">
          <span className="text-accent">Note:</span> All patient information fields are read-only. 
          Patient data is loaded from the database when a valid Patient ID is entered. 
          To update patient information, please use the Patient Management system.
        </p>
      </div>
    </>
  );
};

export default PatientFormSection;