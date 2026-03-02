// pages/doctor/components/PatientSearchSection.jsx
import React from "react";
import { Search, Loader2 } from "lucide-react";

const PatientSearchSection = ({
  patientId,
  setPatientId,
  handleSearchPatient,
  isLoadingPatient,
  availablePatientIds
}) => {
  return (
    <div className="mb-8">
      <label className="block text-sm font-medium mb-2">
        Search Patient by ID
        <span className="text-secondary-text text-xs ml-2">
          (Search to load existing patient data)
        </span>
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary-text" />
          <input
            type="text"
            value={patientId}
            onChange={setPatientId}
            placeholder="Enter Patient ID (e.g., PATXXXXXX)"
            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {isLoadingPatient && (
            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-accent animate-spin" />
          )}
        </div>
        <button
          onClick={handleSearchPatient}
          disabled={isLoadingPatient}
          className="px-6 bg-accent hover:bg-accent/80 text-primary-bg font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoadingPatient ? "Loading..." : "Search"}
        </button>
      </div>

      {availablePatientIds.length > 0 && (
        <div className="mt-3">
          <p className="text-sm text-secondary-text mb-1">
            Available Patient IDs:{" "}
            {availablePatientIds.slice(0, 5).join(", ")}
            {availablePatientIds.length > 5 &&
              ` ...and ${availablePatientIds.length - 5} more`}
          </p>
        </div>
      )}
    </div>
  );
};

export default PatientSearchSection;