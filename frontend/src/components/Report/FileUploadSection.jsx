// pages/doctor/components/FileUploadSection.jsx
import React from "react";
import { Upload, CheckCircle, FileText, ChevronRight, XCircle, AlertCircle } from "lucide-react";

const FileUploadSection = ({
  formData,
  calculateAge,
  file,
  filePreview,
  handleFileUpload,
  setFile,
  setFilePreview,
  handleBack,
  handleNextStep,
  fileError, // Add fileError prop for error handling
  setFileError // Add setFileError prop to clear errors
}) => {
  
  // Custom file upload handler to validate file type
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Clear any previous errors
    if (setFileError) setFileError(null);
    
    // Get file extension
    const fileName = selectedFile.name.toLowerCase();
    const validExtensions = ['.dcm', '.dicom'];
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
    
    // Check if file type is valid
    if (!validExtensions.includes(fileExtension)) {
      if (setFileError) setFileError(`Invalid file type. Only .dcm and .dicom files are allowed.`);
      return;
    }
    
    // Check file size (max 50MB)
    if (selectedFile.size > 50 * 1024 * 1024) {
      if (setFileError) setFileError(`File size exceeds 50MB limit.`);
      return;
    }

    // If valid, proceed with file upload
    handleFileUpload(e);
  };

  return (
    <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-6">
        <Upload className="w-6 h-6 text-accent" />
        <h2 className="text-xl font-bold">Upload MRI Scan</h2>
      </div>

      {/* Patient Summary */}
      {formData.full_name && (
        <div className="mb-6 p-4 bg-white/5 rounded-xl">
          <h3 className="font-medium mb-2">Patient Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div>
              <p className="text-secondary-text">Name</p>
              <p className="font-medium">{formData.full_name}</p>
            </div>
            <div>
              <p className="text-secondary-text">Age</p>
              <p className="font-medium">
                {formData.date_of_birth
                  ? calculateAge(formData.date_of_birth) + " years"
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-secondary-text">Gender</p>
              <p className="font-medium">{formData.gender || "N/A"}</p>
            </div>
            <div>
              <p className="text-secondary-text">Blood Group</p>
              <p className="font-medium">
                {formData.bloodGroup || "N/A"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* File Error Message */}
      {fileError && (
        <div className="mb-6 p-4 bg-[#F3B6C6]/10 border border-[#F3B6C6]/20 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-[#F3B6C6]" />
            <h3 className="font-medium text-[#F3B6C6]">Invalid File</h3>
          </div>
          <p className="text-sm text-secondary-text">{fileError}</p>
          <button
            onClick={() => setFileError && setFileError(null)}
            className="mt-2 text-sm text-[#F3B6C6] hover:text-[#F3B6C6]/80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* File Upload Area */}
      <div
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
          file
            ? "border-accent/50 bg-accent/5"
            : fileError
            ? "border-[#F3B6C6]/50 bg-[#F3B6C6]/5"
            : "border-white/20 hover:border-accent/50 hover:bg-white/5"
        }`}
        onClick={() => document.getElementById("file-upload").click()}
      >
        <input
          id="file-upload"
          type="file"
          accept=".dcm,.dicom"
          onChange={handleFileChange}
          className="hidden"
        />

        {file ? (
          <div>
            <CheckCircle className="w-12 h-12 text-accent mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              DICOM File Selected
            </h3>
            <p className="text-secondary-text mb-2">{file.name}</p>
            <p className="text-sm text-secondary-text">
              {(file.size / (1024 * 1024)).toFixed(2)} MB • DICOM Format
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                setFilePreview(null);
                if (setFileError) setFileError(null);
              }}
              className="mt-4 text-sm text-[#F3B6C6] hover:text-[#F3B6C6]/80"
            >
              Remove file
            </button>
          </div>
        ) : (
          <div>
            <Upload className="w-12 h-12 text-secondary-text mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              Upload DICOM File
            </h3>
            <p className="text-secondary-text mb-4">
              Click to select .dcm or .dicom file
            </p>
            <div className="flex flex-col items-center gap-2 text-sm text-secondary-text">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#2DD4BF]" />
                <span>Allowed: .dcm, .dicom files only</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#F3B6C6]" />
                <span>Other file types (jpg, png, etc.) are not supported</span>
              </div>
              <div className="mt-2 text-xs">
                Maximum file size: 50MB
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DICOM Info */}
      {file && (
        <div className="mt-6 p-4 bg-[#1E90FF]/10 rounded-xl border border-[#1E90FF]/20">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-[#1E90FF]" />
            <h3 className="font-medium">DICOM File Ready for Analysis</h3>
          </div>
          <p className="text-sm text-secondary-text">
            This is a medical-grade DICOM file. Our AI will perform 3D
            volumetric analysis for tumor detection and generate detailed medical reports.
          </p>
          <div className="mt-3 flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-[#1E90FF] rounded-full"></div>
              <span>3D Volumetric Analysis</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-[#1E90FF] rounded-full"></div>
              <span>Medical Metadata Extraction</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-[#1E90FF] rounded-full"></div>
              <span>AI-powered Tumor Detection</span>
            </div>
          </div>
        </div>
      )}

      {/* File Requirements */}
      {!file && (
        <div className="mt-6 p-4 bg-white/5 rounded-xl">
          <h3 className="font-medium mb-2">File Requirements</h3>
          <ul className="space-y-2 text-sm text-secondary-text">
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-accent rounded-full mt-1.5"></div>
              <span><strong>File Format:</strong> Only .dcm or .dicom files (Digital Imaging and Communications in Medicine)</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-accent rounded-full mt-1.5"></div>
              <span><strong>Maximum Size:</strong> 50 megabytes (MB)</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-accent rounded-full mt-1.5"></div>
              <span><strong>Why DICOM only?</strong> DICOM files contain medical metadata and 3D data essential for accurate AI analysis</span>
            </li>
            <li className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-accent rounded-full mt-1.5"></div>
              <span><strong>Common image formats (JPG, PNG, etc.)</strong> are not accepted as they lack medical metadata</span>
            </li>
          </ul>
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-white/10 flex justify-between">
        <button
          onClick={handleBack}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors"
        >
          Back
        </button>
        <button
          onClick={handleNextStep}
          disabled={!file}
          className={`px-8 py-3 font-semibold rounded-xl transition-all flex items-center gap-2 ${
            file
              ? "bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg hover:shadow-lg hover:shadow-accent/20"
              : "bg-white/10 text-secondary-text cursor-not-allowed"
          }`}
        >
          Next: Analyze & Generate
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default FileUploadSection;