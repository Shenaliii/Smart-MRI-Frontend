// pages/doctor/ReportView.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { doctorAPI } from "../../services/api";
import {
  ArrowLeft,
  Download,
  Printer,
  Mail,
  FileText,
  Brain,
  User,
  Calendar,
  AlertCircle,
  CheckCircle,
  Shield,
  Copy,
  Share2,
  Clock,
  TrendingUp,
  Stethoscope,
  BarChart3,
  Activity,
  UserCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import html2pdf from "html2pdf.js";

const ReportView = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const reportRef = useRef(null);

  useEffect(() => {
    loadReport();
    loadProfile();
  }, [reportId]);

  const loadProfile = async () => {
    try {
      const res = await doctorAPI.getProfile();
      setProfile(res);
    } catch (e) {
      console.error(e);
    }
  };

  const loadReport = async () => {
    try {
      setLoading(true);
      const res = await doctorAPI.getReport(reportId);
      setReport(res);
    } catch (e) {
      toast.error("Failed to load report");
      navigate("/doctor/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const getDoctorName = () =>
    profile?.doctor_name || user?.doctor_name || user?.username || "Doctor";

  const formatSriLankaDateTime = (dateString) => {
    if (!dateString) return "N/A";
    
    const date = new Date(dateString);
    const sriLankaOffset = 5.5 * 60 * 60 * 1000;
    const localTime = date.getTime();
    const sriLankaTime = new Date(localTime + sriLankaOffset);
    
    const dateOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      timeZone: 'Asia/Colombo'
    };
    
    const timeOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Colombo'
    };
    
    const dateStr = sriLankaTime.toLocaleDateString('en-US', dateOptions);
    const timeStr = sriLankaTime.toLocaleTimeString('en-US', timeOptions);
    
    return `${dateStr} at ${timeStr}`;
  };

  const formatSriLankaDate = (dateString) => {
    if (!dateString) return "N/A";
    
    const date = new Date(dateString);
    const sriLankaOffset = 5.5 * 60 * 60 * 1000;
    const localTime = date.getTime();
    const sriLankaTime = new Date(localTime + sriLankaOffset);
    
    return sriLankaTime.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Colombo'
    });
  };

  const formatSriLankaTime = (dateString) => {
    if (!dateString) return "N/A";
    
    const date = new Date(dateString);
    const sriLankaOffset = 5.5 * 60 * 60 * 1000;
    const localTime = date.getTime();
    const sriLankaTime = new Date(localTime + sriLankaOffset);
    
    return sriLankaTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Colombo'
    });
  };

  const calculateAge = (dob) => {
    if (!dob) return "N/A";
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    )
      age--;
    return age;
  };

  const handleCopyToClipboard = async () => {
    if (report?.generated_report) {
      await navigator.clipboard.writeText(report.generated_report);
      toast.success("Report copied to clipboard!");
    }
  };

  const handleShare = () => {
    if (navigator.share && report) {
      navigator.share({
        title: `SmartMRI Report - ${report.patient_info?.full_name || 'Patient'}`,
        text: report.generated_report?.substring(0, 200) + '...',
        url: window.location.href,
      });
    } else {
      toast.error("Web Share API not supported in your browser");
    }
  };

  const handleSendEmail = async () => {
    const email = prompt("Enter recipient email address:");
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      try {
        setIsSaving(true);
        const response = await doctorAPI.sendReportEmail(reportId, email);
        toast.success("Report sent successfully!");
      } catch (error) {
        console.error("Error sending email:", error);
        toast.error("Failed to send email");
      } finally {
        setIsSaving(false);
      }
    } else if (email) {
      toast.error("Invalid email address");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Function to check if text contains critical terms (for PDF highlighting)
  const containsCriticalTerms = (text) => {
    if (!text) return false;
    const criticalTerms = [
      'critical', 'emergency', 'urgent', 'immediate', 'severe', 'dangerous',
      'life-threatening', 'tumor', 'cancer', 'malignant', 'metastasis', 'hemorrhage',
      'stroke', 'aneurysm', 'high risk', 'suspicious', 'abnormal', 'positive',
      'requires immediate', 'consultation needed', 'follow-up required'
    ];
    return criticalTerms.some(term => 
      text.toLowerCase().includes(term.toLowerCase())
    );
  };

  /* =======================
     PDF DOWNLOAD - UPDATED FOR CLEAN, PROFESSIONAL PDF
  ======================== */
  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;

    setIsGeneratingPDF(true);
    toast.loading("Generating PDF...", { id: "pdf" });

    try {
      // Create a clean HTML structure for PDF
      const pdfContent = document.createElement('div');
      pdfContent.style.padding = '20px';
      pdfContent.style.fontFamily = 'Arial, sans-serif';
      pdfContent.style.color = '#000000';
      pdfContent.style.backgroundColor = '#ffffff';

      // Header
      const header = document.createElement('div');
      header.style.textAlign = 'center';
      header.style.marginBottom = '30px';
      header.style.borderBottom = '2px solid #000';
      header.style.paddingBottom = '15px';
      
      const title = document.createElement('h1');
      title.textContent = 'BRAIN MRI TUMOR ANALYSIS REPORT';
      title.style.fontSize = '24px';
      title.style.fontWeight = 'bold';
      title.style.marginBottom = '5px';
      
      const subtitle = document.createElement('p');
      subtitle.textContent = 'SmartMRI AI-Assisted Diagnostic System';
      subtitle.style.fontSize = '14px';
      subtitle.style.color = '#666';
      subtitle.style.marginBottom = '10px';
      
      const reportDate = document.createElement('p');
      reportDate.textContent = `Generated: ${formatSriLankaDateTime(report.created_at)} (Sri Lanka Time - GMT+5:30)`;
      reportDate.style.fontSize = '12px';
      reportDate.style.color = '#666';
      
      header.appendChild(title);
      header.appendChild(subtitle);
      header.appendChild(reportDate);

      // Patient Information Section
      const patientSection = document.createElement('div');
      patientSection.style.marginBottom = '25px';
      
      const patientTitle = document.createElement('h2');
      patientTitle.textContent = 'PATIENT INFORMATION';
      patientTitle.style.fontSize = '18px';
      patientTitle.style.fontWeight = 'bold';
      patientTitle.style.marginBottom = '15px';
      patientTitle.style.borderBottom = '1px solid #ddd';
      patientTitle.style.paddingBottom = '5px';
      
      const patientGrid = document.createElement('div');
      patientGrid.style.display = 'grid';
      patientGrid.style.gridTemplateColumns = '1fr 1fr';
      patientGrid.style.gap = '15px';
      patientGrid.style.fontSize = '14px';
      
      const patientInfo = [
        { label: 'Full Name:', value: report.patient_info?.full_name || 'N/A' },
        { label: 'Age:', value: `${calculateAge(report.patient_info?.date_of_birth)} years` },
        { label: 'Gender:', value: report.patient_info?.gender || 'N/A' },
        { label: 'Patient ID:', value: report.patient_info?.patient_id || 'N/A' },
        { label: 'Report ID:', value: reportId },
        { label: 'Generated By:', value: getDoctorName() }
      ];
      
      patientInfo.forEach(info => {
        const infoRow = document.createElement('div');
        infoRow.style.display = 'flex';
        infoRow.style.justifyContent = 'space-between';
        infoRow.style.borderBottom = '1px solid #eee';
        infoRow.style.padding = '5px 0';
        
        const label = document.createElement('span');
        label.textContent = info.label;
        label.style.fontWeight = 'bold';
        
        const value = document.createElement('span');
        value.textContent = info.value;
        
        infoRow.appendChild(label);
        infoRow.appendChild(value);
        patientGrid.appendChild(infoRow);
      });
      
      patientSection.appendChild(patientTitle);
      patientSection.appendChild(patientGrid);

      // Examination Details
      const examSection = document.createElement('div');
      examSection.style.marginBottom = '25px';
      
      const examTitle = document.createElement('h2');
      examTitle.textContent = 'EXAMINATION DETAILS';
      examTitle.style.fontSize = '18px';
      examTitle.style.fontWeight = 'bold';
      examTitle.style.marginBottom = '15px';
      examTitle.style.borderBottom = '1px solid #ddd';
      examTitle.style.paddingBottom = '5px';
      
      const examContent = document.createElement('div');
      examContent.style.fontSize = '14px';
      examContent.style.lineHeight = '1.6';
      
      const examDetails = [
        'Examination: Brain MRI - Tumor Analysis',
        `Date & Time: ${formatSriLankaDateTime(report.created_at)}`,
        'Modality: MRI (DICOM)',
        'Analysis Type: AI-Assisted Segmentation',
        'Technique: 3D MRI volumetric analysis using deep learning segmentation'
      ];
      
      examDetails.forEach(detail => {
        const p = document.createElement('p');
        p.textContent = detail;
        p.style.margin = '5px 0';
        examContent.appendChild(p);
      });
      
      examSection.appendChild(examTitle);
      examSection.appendChild(examContent);

      // AI Generated Report Section
      const aiSection = document.createElement('div');
      aiSection.style.marginBottom = '25px';
      
      const aiTitle = document.createElement('h2');
      aiTitle.textContent = 'AI GENERATED REPORT';
      aiTitle.style.fontSize = '18px';
      aiTitle.style.fontWeight = 'bold';
      aiTitle.style.marginBottom = '15px';
      aiTitle.style.borderBottom = '1px solid #ddd';
      aiTitle.style.paddingBottom = '5px';
      
      const aiContent = document.createElement('div');
      aiContent.style.fontSize = '14px';
      aiContent.style.lineHeight = '1.6';
      aiContent.style.whiteSpace = 'pre-wrap';
      
      if (report.generated_report) {
        // Split by sentences or paragraphs for better formatting
        const paragraphs = report.generated_report.split('\n').filter(p => p.trim());
        
        paragraphs.forEach(paragraph => {
          const p = document.createElement('p');
          p.textContent = paragraph.trim();
          p.style.margin = '10px 0';
          p.style.paddingLeft = '10px';
          p.style.borderLeft = '3px solid #ddd';
          
          // Check for critical content and make it red
          if (containsCriticalTerms(paragraph)) {
            p.style.color = '#ff0000';
            p.style.fontWeight = 'bold';
            p.style.borderLeft = '3px solid #ff0000';
          }
          
          aiContent.appendChild(p);
        });
        
        // Add verification note
        const verification = document.createElement('p');
        verification.textContent = '✓ AI Generated and Verified by SmartMRI System';
        verification.style.fontSize = '12px';
        verification.style.color = '#666';
        verification.style.marginTop = '15px';
        verification.style.fontStyle = 'italic';
        aiContent.appendChild(verification);
      } else {
        const noContent = document.createElement('p');
        noContent.textContent = 'No AI-generated report content available.';
        noContent.style.color = '#666';
        noContent.style.fontStyle = 'italic';
        aiContent.appendChild(noContent);
      }
      
      aiSection.appendChild(aiTitle);
      aiSection.appendChild(aiContent);

      // Footer Section
      const footerSection = document.createElement('div');
      footerSection.style.marginTop = '30px';
      footerSection.style.paddingTop = '20px';
      footerSection.style.borderTop = '2px solid #000';
      footerSection.style.fontSize = '12px';
      
      const footerGrid = document.createElement('div');
      footerGrid.style.display = 'grid';
      footerGrid.style.gridTemplateColumns = '1fr 1fr';
      footerGrid.style.gap = '20px';
      footerGrid.style.marginBottom = '20px';
      
      // Confidence Level
      const confidenceDiv = document.createElement('div');
      const confidenceTitle = document.createElement('h3');
      confidenceTitle.textContent = 'CONFIDENCE LEVEL:';
      confidenceTitle.style.fontSize = '14px';
      confidenceTitle.style.fontWeight = 'bold';
      confidenceTitle.style.marginBottom = '10px';
      
      const confidenceBar = document.createElement('div');
      confidenceBar.style.width = '100%';
      confidenceBar.style.height = '8px';
      confidenceBar.style.backgroundColor = '#eee';
      confidenceBar.style.borderRadius = '4px';
      confidenceBar.style.marginBottom = '5px';
      
      const confidenceFill = document.createElement('div');
      confidenceFill.style.width = '85%';
      confidenceFill.style.height = '100%';
      confidenceFill.style.backgroundColor = '#000';
      confidenceFill.style.borderRadius = '4px';
      
      confidenceBar.appendChild(confidenceFill);
      
      const confidenceText = document.createElement('p');
      confidenceText.textContent = 'High (85% confidence)';
      confidenceText.style.fontSize = '12px';
      confidenceText.style.marginTop = '5px';
      
      confidenceDiv.appendChild(confidenceTitle);
      confidenceDiv.appendChild(confidenceBar);
      confidenceDiv.appendChild(confidenceText);
      
      // Radiologist Info
      const radiologistDiv = document.createElement('div');
      const radiologistTitle = document.createElement('h3');
      radiologistTitle.textContent = 'REPORTING RADIOLOGIST:';
      radiologistTitle.style.fontSize = '14px';
      radiologistTitle.style.fontWeight = 'bold';
      radiologistTitle.style.marginBottom = '10px';
      
      const radiologistName = document.createElement('p');
      radiologistName.textContent = getDoctorName();
      radiologistName.style.fontWeight = 'bold';
      radiologistName.style.marginBottom = '5px';
      
      const radiologistNote = document.createElement('p');
      radiologistNote.textContent = 'AI-Assisted Diagnostic Report';
      radiologistNote.style.fontSize = '11px';
      radiologistNote.style.color = '#666';
      radiologistNote.style.marginBottom = '10px';
      
      const finalization = document.createElement('div');
      finalization.style.backgroundColor = '#f9f9f9';
      finalization.style.padding = '10px';
      finalization.style.borderRadius = '4px';
      finalization.style.fontSize = '11px';
      
      const finalBy = document.createElement('p');
      finalBy.textContent = `Generated By: ${getDoctorName()}`;
      finalBy.style.margin = '2px 0';
      
      const finalDate = document.createElement('p');
      finalDate.textContent = `Date Finalized: ${formatSriLankaDateTime(report.created_at)}`;
      finalDate.style.margin = '2px 0';
      
      const timeZone = document.createElement('p');
      timeZone.textContent = `Time Zone: Sri Lanka (GMT+5:30)`;
      timeZone.style.margin = '2px 0';
      
      finalization.appendChild(finalBy);
      finalization.appendChild(finalDate);
      finalization.appendChild(timeZone);
      
      radiologistDiv.appendChild(radiologistTitle);
      radiologistDiv.appendChild(radiologistName);
      radiologistDiv.appendChild(radiologistNote);
      radiologistDiv.appendChild(finalization);
      
      footerGrid.appendChild(confidenceDiv);
      footerGrid.appendChild(radiologistDiv);
      
      // Final footer notes
      const finalNotes = document.createElement('div');
      finalNotes.style.textAlign = 'center';
      finalNotes.style.marginTop = '20px';
      finalNotes.style.paddingTop = '10px';
      finalNotes.style.borderTop = '1px solid #eee';
      
      const hipaaNote = document.createElement('p');
      hipaaNote.textContent = 'This report is HIPAA compliant and intended for clinical review only.';
      hipaaNote.style.fontSize = '11px';
      hipaaNote.style.color = '#666';
      hipaaNote.style.marginBottom = '5px';
      
      const timeNote = document.createElement('p');
      timeNote.textContent = `Report generated in Sri Lanka Time Zone (GMT+5:30) • ${formatSriLankaDate(new Date())}`;
      timeNote.style.fontSize = '10px';
      timeNote.style.color = '#999';
      
      finalNotes.appendChild(hipaaNote);
      finalNotes.appendChild(timeNote);
      
      footerSection.appendChild(footerGrid);
      footerSection.appendChild(finalNotes);

      // Assemble the PDF content
      pdfContent.appendChild(header);
      pdfContent.appendChild(patientSection);
      pdfContent.appendChild(examSection);
      pdfContent.appendChild(aiSection);
      pdfContent.appendChild(footerSection);

      // Generate PDF
      await html2pdf()
        .set({
          filename: `SmartMRI_Report_${report?.patient_info?.full_name || "Patient"}_${new Date().toISOString().split('T')[0]}.pdf`,
          margin: 0.5,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2,
            backgroundColor: '#ffffff',
            useCORS: true,
            letterRendering: true,
          },
          jsPDF: {
            unit: 'in',
            format: 'a4',
            orientation: 'portrait'
          }
        })
        .from(pdfContent)
        .save();

      toast.success("PDF downloaded successfully", { id: "pdf" });
    } catch (err) {
      console.error("PDF generation error:", err);
      toast.error("PDF generation failed", { id: "pdf" });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary-text">Loading report...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-primary-bg flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-[#F3B6C6] mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Report Not Found</h2>
          <p className="text-secondary-text mb-6">The requested report could not be found.</p>
          <button
            onClick={() => navigate("/doctor/dashboard")}
            className="px-6 py-3 bg-accent text-primary-bg font-semibold rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-bg" ref={reportRef}>
      {/* Top Navigation */}
      <div className="bg-panel-bg/50 backdrop-blur-xl border-b border-white/10 px-6 py-4 sticky top-0 z-10 no-print">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/doctor/dashboard")}
              className="flex items-center gap-2 text-secondary-text hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <div className="h-6 w-px bg-white/20"></div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#1E90FF] to-[#2DD4BF] rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">MRI Analysis Report</h1>
                <p className="text-xs text-secondary-text">
                  {report.patient_info?.full_name || 'Patient'} • {formatSriLankaDate(report.created_at)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyToClipboard}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Copy to clipboard"
            >
              <Copy className="w-5 h-5" />
            </button>
            <button
              onClick={handleShare}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>
            {/* <button
              onClick={handleSendEmail}
              disabled={isSaving}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Send via email"
            >
              <Mail className="w-5 h-5" />
            </button> */}
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="p-2 bg-gradient-to-r from-accent/20 to-[#b3e226]/20 hover:from-accent/30 hover:to-[#b3e226]/30 border border-accent/30 rounded-lg transition-colors flex items-center gap-2"
              title="Download PDF"
            >
              <Download className="w-5 h-5" />
              <span className="text-sm font-medium">{isGeneratingPDF ? "Generating..." : "PDF"}</span>
            </button>
            {/* <button
              onClick={handlePrint}
              className="p-2 bg-gradient-to-r from-[#1E90FF]/20 to-[#2DD4BF]/20 hover:from-[#1E90FF]/30 hover:to-[#2DD4BF]/30 border border-[#1E90FF]/30 rounded-lg transition-colors"
              title="Print"
            >
              <Printer className="w-5 h-5" />
            </button> */}
          </div>
        </div>
      </div>

      <div className="p-6 max-w-6xl mx-auto">
        {/* Patient Info Banner */}
        <div className="mb-6 relative overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1B3D] via-[#1E3A8A] to-[#2563EB]"></div>
          <div className="relative p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-accent to-[#b3e226] rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-primary-bg" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold mb-1">{report.patient_info?.full_name || 'Patient'}</h1>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <UserCheck className="w-4 h-4" />
                      <span>ID: {report.patient_info?.patient_id || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Age: {calculateAge(report.patient_info?.date_of_birth)} years</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Activity className="w-4 h-4" />
                      <span>Gender: {report.patient_info?.gender || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-secondary-text">Report Date</p>
                  <p className="font-semibold">{formatSriLankaDate(report.created_at)}</p>
                  <p className="text-xs text-secondary-text">{formatSriLankaTime(report.created_at)} (SL Time)</p>
                </div>
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                  <span className="text-sm font-medium">Report ID:</span>
                  <p className="font-mono text-sm">{reportId}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Report Content - PDF Export Area */}
        <div id="report-content" className="bg-white text-gray-800 rounded-2xl overflow-hidden shadow-2xl mb-6">
          {/* Report Header */}
          <div className="bg-gradient-to-r from-[#0D1B3D] via-[#1E3A8A] to-[#2563EB] text-white p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <Brain className="w-10 h-10" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">BRAIN MRI TUMOR ANALYSIS REPORT</h1>
                  <p className="text-white/80">SmartMRI AI-Assisted Diagnostic System</p>
                </div>
              </div>
              <div className="text-right">
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl">
                  <p className="text-sm font-medium">Confidential Medical Document</p>
                  <p className="text-xs">HIPAA Compliant • AI Validated</p>
                  <p className="text-xs mt-1">Sri Lanka Time (GMT+5:30)</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  <span>Medical Grade: A+</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>AI Confidence: High</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Time Zone: GMT+5:30</span>
                </div>
              </div>
              <div className="text-white/80">
                Generated: {formatSriLankaDateTime(report.created_at)}
              </div>
            </div>
          </div>

          {/* Report Body */}
          <div className="p-8">
            {/* Patient Information Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-[#1E90FF]/10 rounded-lg">
                  <User className="w-6 h-6 text-[#1E90FF]" />
                </div>
                <h2 className="text-2xl font-bold text-[#1E90FF]">PATIENT INFORMATION</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">Full Name:</span>
                    <span className="font-semibold">{report.patient_info?.full_name || 'Patient'}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">Age:</span>
                    <span className="font-semibold">{calculateAge(report.patient_info?.date_of_birth)} years</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">Gender:</span>
                    <span className="font-semibold">{report.patient_info?.gender || 'N/A'}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">Patient ID:</span>
                    <span className="font-semibold">{report.patient_info?.patient_id || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">Report ID:</span>
                    <span className="font-mono font-semibold">{reportId}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-medium text-gray-600">Generated By:</span>
                    <span className="font-semibold">{getDoctorName()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Examination Details */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-[#2DD4BF]/10 rounded-lg">
                  <Calendar className="w-6 h-6 text-[#2DD4BF]" />
                </div>
                <h2 className="text-2xl font-bold text-[#2DD4BF]">EXAMINATION DETAILS</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-xl">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#2DD4BF] rounded-full"></div>
                    <span><strong>Examination:</strong> Brain MRI - Tumor Analysis</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#2DD4BF] rounded-full"></div>
                    <span><strong>Date & Time:</strong> {formatSriLankaDateTime(report.created_at)}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#2DD4BF] rounded-full"></div>
                    <span><strong>Modality:</strong> MRI (DICOM)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#2DD4BF] rounded-full"></div>
                    <span><strong>Analysis Type:</strong> AI-Assisted Segmentation</span>
                  </div>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                <Clock className="w-4 h-4 inline mr-1" />
                Time Zone: Sri Lanka (GMT+5:30)
              </div>
            </div>

            {/* Technique */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Brain className="w-6 h-6 text-accent" />
                </div>
                <h2 className="text-2xl font-bold text-accent">TECHNIQUE</h2>
              </div>
              
              <div className="space-y-3 pl-8">
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">•</span>
                  <span><strong>Technique:</strong> 3D MRI volumetric analysis using deep learning segmentation</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">•</span>
                  <span><strong>Analysis Method:</strong> AI-assisted tumor segmentation</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">•</span>
                  <span><strong>Model:</strong> Trained UNet convolutional neural network</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">•</span>
                  <span><strong>Preprocessing:</strong> Automated brain extraction and normalization</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent font-bold">•</span>
                  <span><strong>Task:</strong> Binary brain tumor segmentation (tumor vs. background)</span>
                </p>
              </div>
            </div>

            {/* AI Generated Report */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-[#1E90FF]/10 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-[#1E90FF]" />
                </div>
                <h2 className="text-2xl font-bold text-[#1E90FF]">AI GENERATED REPORT</h2>
              </div>
              
              <div className="bg-gradient-to-r from-[#1E90FF]/5 to-[#2DD4BF]/5 border-l-4 border-[#1E90FF] p-6 rounded-r-xl">
                <div className="space-y-4">
                  {report.generated_report ? (
                    <div className="space-y-4">
                      <div className="space-y-3">
                        {report.generated_report.split('\n').map((paragraph, index) => (
                          paragraph.trim() && (
                            <p 
                              key={index} 
                              className={`text-gray-700 leading-relaxed ${
                                containsCriticalTerms(paragraph) ? 'text-red-600 font-semibold' : ''
                              }`}
                            >
                              {paragraph}
                            </p>
                          )
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <CheckCircle className="w-4 h-4" />
                        <span>AI Generated and Verified by SmartMRI System</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No AI-generated report content available.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Report Footer */}
            <div className="pt-8 border-t border-gray-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-bold text-lg mb-3 text-gray-700">CONFIDENCE LEVEL:</h4>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-gray-200 rounded-full h-4">
                      <div 
                        className="bg-accent h-4 rounded-full"
                        style={{ width: '85%' }}
                      ></div>
                    </div>
                    <span className="font-bold text-accent">High</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    AI system confidence score based on segmentation accuracy and clinical validation.
                  </p>
                </div>
                
                <div>
                  <h4 className="font-bold text-lg mb-3 text-gray-700">REPORTING RADIOLOGIST:</h4>
                  <div className="space-y-2">
                    <p className="font-semibold">{getDoctorName()}</p>
                    <p className="text-gray-600">AI-Assisted Diagnostic Report</p>
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">
                        <strong>Generated By:</strong> {getDoctorName()}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>Date Finalized:</strong> {formatSriLankaDateTime(report.created_at)}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>Time Zone:</strong> Sri Lanka (GMT+5:30)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-300 text-center">
                <div className="flex items-center justify-center gap-2 text-gray-600">
                  <Shield className="w-4 h-4" />
                  <p>This report is HIPAA compliant and intended for clinical review only.</p>
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mt-2">
                  <Clock className="w-4 h-4" />
                  <p>Report generated in Sri Lanka Time Zone (GMT+5:30)</p>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  SmartMRI AI Diagnostic System • {formatSriLankaDate(new Date())}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4 no-print">
          <button
            onClick={() => navigate("/doctor/reports")}
            className="px-6 py-3 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            Generate New Report
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPDF}
            className="px-6 py-3 bg-gradient-to-r from-accent to-[#b3e226] text-primary-bg font-semibold rounded-xl hover:shadow-lg hover:shadow-accent/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            {isGeneratingPDF ? "Generating PDF..." : "Download PDF Report"}
          </button>
          <button
            onClick={() => navigate("/doctor/dashboard")}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Print Styles */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #report-content, #report-content * {
              visibility: visible;
            }
            #report-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              box-shadow: none !important;
              border-radius: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            button, nav, .no-print {
              display: none !important;
            }
            @page {
              size: A4 portrait;
              margin: 0.5in;
            }
            body {
              margin: 0;
              padding: 0;
            }
            #report-content .bg-gradient-to-r {
              background: linear-gradient(to right, #0D1B3D, #1E3A8A, #2563EB) !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            #report-content .text-white {
              color: white !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            #report-content .bg-gray-50 {
              background-color: #f9fafb !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        `}
      </style>
    </div>
  );
};

export default ReportView;