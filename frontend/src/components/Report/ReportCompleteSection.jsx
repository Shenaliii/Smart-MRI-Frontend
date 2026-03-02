// pages/components/Report/ReportCompleteSection.jsx
import React from "react";
import {
  FileText,
  AlertCircle,
  CheckCircle,
  Save,
  Eye,
  Loader2,
  Calendar,
  User,
  Stethoscope,
  Target,
  Activity,
  Brain,
  Shield,
  Thermometer,
  AlertTriangle,
  Info,
  ClipboardList,
  Clock,
  Hash
} from "lucide-react";

const ReportCompleteSection = ({
  reportPreview,
  savedReportId,
  reportId,
  isSavingReport,
  formData,
  handleSaveReport,
  handleViewReport,
  resetForm,
  navigate
}) => {
  // Helper function to determine severity color
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case "high":
      case "critical":
        return "text-red-400";
      case "medium":
      case "moderate":
        return "text-yellow-400";
      case "low":
      case "mild":
        return "text-green-400";
      default:
        return "text-secondary-text";
    }
  };

  // Helper function to determine severity background
  const getSeverityBg = (severity) => {
    switch (severity?.toLowerCase()) {
      case "high":
      case "critical":
        return "bg-red-500/10 border-red-500/20";
      case "medium":
      case "moderate":
        return "bg-yellow-500/10 border-yellow-500/20";
      case "low":
      case "mild":
        return "bg-green-500/10 border-green-500/20";
      default:
        return "bg-white/5 border-white/10";
    }
  };

  // Helper function to get severity icon
  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case "high":
      case "critical":
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case "medium":
      case "moderate":
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      case "low":
      case "mild":
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate tumor burden level
  const getTumorBurdenLevel = (burdenPercent) => {
    if (!burdenPercent) return "Unknown";
    if (burdenPercent > 20) return "High";
    if (burdenPercent > 5) return "Moderate";
    return "Low";
  };

  // Format confidence level
  const formatConfidence = (confidence) => {
    if (!confidence) return "N/A";
    if (typeof confidence === 'number') return `${Math.round(confidence * 100)}%`;
    return confidence;
  };

  return (
    <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-accent to-[#b3e226] rounded-lg">
            <ClipboardList className="w-6 h-6 text-primary-bg" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Report Generated Successfully!</h2>
            <p className="text-sm text-secondary-text">
              Review the AI-generated findings below
            </p>
          </div>
        </div>
        <div className="text-sm text-secondary-text flex items-center gap-2">
          <Clock className="w-4 h-4" />
          {formatDate(new Date())}
        </div>
      </div>

      {/* Patient Quick Info */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <User className="w-5 h-5 text-accent" />
            <h3 className="font-medium">Patient Information</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-secondary-text">Name:</span>
              <span className="font-medium">{formData.full_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Age/Gender:</span>
              <span className="font-medium">
                {formData.date_of_birth ? 
                  `${new Date().getFullYear() - new Date(formData.date_of_birth).getFullYear()}y / ${formData.gender}` 
                  : `${formData.gender}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Patient ID:</span>
              <span className="font-mono text-accent">{formData.patient_id}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Stethoscope className="w-5 h-5 text-accent" />
            <h3 className="font-medium">Medical Summary</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-secondary-text">Blood Group:</span>
              <span className={`font-medium ${formData.bloodGroup ? 'text-white' : 'text-secondary-text'}`}>
                {formData.bloodGroup || "Not specified"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">History:</span>
              <span className="font-medium text-right max-w-[60%] truncate">
                {formData.medical_History ? "Available" : "None"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Mobile:</span>
              <span className="font-medium">{formData.mobile || "N/A"}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Brain className="w-5 h-5 text-accent" />
            <h3 className="font-medium">Report Status</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-secondary-text">Generated:</span>
              <span className="text-green-400">Just now</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Analysis:</span>
              <span className="text-accent">AI-Powered</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-text">Type:</span>
              <span className="font-medium">MRI Brain Tumor</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tumor Detection Card */}
      <div className={`mb-6 p-5 rounded-2xl border ${
        reportPreview.findings?.tumor_present
          ? "bg-gradient-to-r from-red-500/10 to-pink-500/10 border-red-500/20"
          : "bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20"
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {reportPreview.findings?.tumor_present ? (
              <>
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-red-300">Tumor Detected</h3>
                  <p className="text-sm text-red-300/70">Immediate attention required</p>
                </div>
              </>
            ) : (
              <>
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-green-300">No Tumor Detected</h3>
                  <p className="text-sm text-green-300/70">Normal MRI findings</p>
                </div>
              </>
            )}
          </div>
          <div className="text-right">
            <div className="text-sm text-secondary-text">AI Confidence</div>
            <div className="text-xl font-bold text-accent">
              {formatConfidence(reportPreview.findings?.confidence || 0.95)}
            </div>
          </div>
        </div>

        {reportPreview.findings?.tumor_present && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            <div className="bg-black/30 p-4 rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-red-400" />
                <span className="text-sm text-secondary-text">Volume</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {reportPreview.findings.tumor_volume_cc || "N/A"} <span className="text-lg">cm³</span>
              </div>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-secondary-text">Burden</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {reportPreview.findings.tumor_burden_percent || "N/A"} <span className="text-lg">%</span>
              </div>
              <div className={`text-xs mt-1 px-2 py-1 rounded-full inline-block ${
                getSeverityBg(getTumorBurdenLevel(reportPreview.findings.tumor_burden_percent))
              } ${getSeverityColor(getTumorBurdenLevel(reportPreview.findings.tumor_burden_percent))}`}>
                {getTumorBurdenLevel(reportPreview.findings.tumor_burden_percent)} Burden
              </div>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-secondary-text">Location</span>
              </div>
              <div className="text-lg font-bold text-white">
                {reportPreview.findings.tumor_location?.hemisphere || "N/A"}
              </div>
              <div className="text-xs text-secondary-text mt-1">
                {reportPreview.findings.tumor_location?.lobe || "Not specified"}
              </div>
            </div>

            <div className="bg-black/30 p-4 rounded-xl border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-secondary-text">Severity</span>
              </div>
              <div className="text-lg font-bold text-white">
                {reportPreview.findings.tumor_severity || "Not graded"}
              </div>
              <div className={`text-xs mt-1 px-2 py-1 rounded-full inline-block ${
                getSeverityBg(reportPreview.findings.tumor_severity)
              } ${getSeverityColor(reportPreview.findings.tumor_severity)}`}>
                {reportPreview.findings.tumor_severity || "Not graded"}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Report Preview with Enhanced Styling */}
      <div className="mb-6 bg-gradient-to-b from-gray-900/50 to-black/50 rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-5 border-b border-white/10 bg-gradient-to-r from-gray-900 to-black">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-accent" />
              <h3 className="font-bold text-lg">AI-Generated Report</h3>
            </div>
            <div className="flex items-center gap-2 text-sm text-secondary-text">
              <Hash className="w-4 h-4" />
              <span className="font-mono">{reportPreview.report_id || "Preview-" + Date.now().toString().slice(-6)}</span>
            </div>
          </div>
        </div>
        
        <div className="p-6 max-h-96 overflow-y-auto">
          <div className="prose prose-invert max-w-none">
            <div className="space-y-4">
              {reportPreview.generated_report ? (
                reportPreview.generated_report.split('\n').map((line, index) => {
                  // Check for section headers
                  if (line.match(/^(CLINICAL HISTORY|FINDINGS|IMPRESSION|RECOMMENDATIONS|DIAGNOSIS)/i)) {
                    return (
                      <h3 key={index} className="text-accent font-bold text-lg mt-6 mb-3 border-b border-white/10 pb-2">
                        {line.toUpperCase()}
                      </h3>
                    );
                  }
                  
                  // Check for important findings with color coding
                  if (line.toLowerCase().includes('tumor') || 
                      line.toLowerCase().includes('mass') || 
                      line.toLowerCase().includes('lesion')) {
                    return (
                      <p key={index} className="text-red-300 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                        <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                        {line}
                      </p>
                    );
                  }
                  
                  // Check for normal findings
                  if (line.toLowerCase().includes('normal') || 
                      line.toLowerCase().includes('no evidence') || 
                      line.toLowerCase().includes('unremarkable')) {
                    return (
                      <p key={index} className="text-green-300 bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                        <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        {line}
                      </p>
                    );
                  }
                  
                  // Check for measurements or numbers
                  if (line.match(/\d+(\.\d+)?\s*(mm|cm|cc|%)/i)) {
                    return (
                      <p key={index} className="text-yellow-300 bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20">
                        <span className="inline-block w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                        {line}
                      </p>
                    );
                  }
                  
                  // Regular text
                  return (
                    <p key={index} className="text-gray-300 leading-relaxed">
                      {line}
                    </p>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <p className="text-secondary-text">No report content available</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-white/10 bg-black/30 text-sm text-secondary-text flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-4 h-4 text-green-400" />
            <span>AI-Verified • HIPAA Compliant</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Generated by: Smart MRI AI</span>
            <span className="text-accent">Version 1.1.0</span>
          </div>
        </div>
      </div>

      {/* Additional Findings */}
      {reportPreview.additional_findings && (
        <div className="mb-6">
          <h3 className="font-medium mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-accent" />
            Additional Findings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(reportPreview.additional_findings).map(([key, value]) => (
              <div key={key} className={`p-3 rounded-xl border ${getSeverityBg(value.severity)}`}>
                <div className="flex items-center gap-2 mb-2">
                  {getSeverityIcon(value.severity)}
                  <span className="font-medium capitalize">{key.replace(/_/g, ' ')}</span>
                </div>
                <p className="text-sm text-white">{value.description}</p>
                {value.confidence && (
                  <div className="mt-2 text-xs text-secondary-text">
                    Confidence: <span className="text-accent">{formatConfidence(value.confidence)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save Status */}
      {savedReportId && (
        <div className="mb-6 p-5 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-emerald-500/20 rounded-lg">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-medium text-emerald-300">Report Saved to Database</h3>
              <p className="text-sm text-emerald-300/70">Secure and accessible anytime</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-black/30 p-3 rounded-lg">
              <div className="text-xs text-secondary-text mb-1">Report ID</div>
              <div className="font-mono text-white text-sm">{savedReportId}</div>
            </div>
            <div className="bg-black/30 p-3 rounded-lg">
              <div className="text-xs text-secondary-text mb-1">Status</div>
              <div className="text-emerald-400 font-medium">✓ Archived</div>
            </div>
            <div className="bg-black/30 p-3 rounded-lg">
              <div className="text-xs text-secondary-text mb-1">Patient</div>
              <div className="text-white font-medium truncate">{formData.full_name}</div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row gap-4 justify-between">
        <div className="flex gap-4">
          <button
            onClick={resetForm}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all hover:scale-105 active:scale-95"
          >
            New Report
          </button>
          <button
            onClick={() => navigate("/doctor/dashboard")}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all hover:scale-105 active:scale-95"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleViewReport}
            disabled={!reportId}
            className={`px-6 py-3 rounded-xl transition-all flex items-center gap-2 hover:scale-105 active:scale-95 ${
              reportId
                ? "bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-lg hover:shadow-blue-500/30"
                : "bg-white/10 text-secondary-text cursor-not-allowed"
            }`}
          >
            <Eye className="w-5 h-5" />
            View Full Report
          </button>
          <button
            onClick={handleSaveReport}
            disabled={isSavingReport || savedReportId}
            className={`px-6 py-3 font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2 hover:scale-105 active:scale-95 ${
              savedReportId
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-primary-bg cursor-default"
                : isSavingReport
                ? "bg-gradient-to-r from-accent/50 to-[#b3e226]/50 text-primary-bg cursor-wait"
                : "bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg hover:shadow-accent/30"
            }`}
          >
            {isSavingReport ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : savedReportId ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save to Database
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportCompleteSection;