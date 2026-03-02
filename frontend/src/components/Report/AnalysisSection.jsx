// pages/doctor/components/AnalysisSection.jsx
import React from "react";
import { Brain, CheckCircle, Loader2 } from "lucide-react";

const AnalysisSection = ({ analysisProgress, isAnalyzing }) => {
  return (
    <div className="bg-panel-bg/40 backdrop-blur-sm rounded-2xl border border-white/10 p-8 text-center">
      <div className="flex items-center justify-center gap-3 mb-6">
        <Brain className="w-8 h-8 text-accent" />
        <h2 className="text-2xl font-bold">AI Analysis in Progress</h2>
      </div>

      <div className="max-w-md mx-auto">
        {/* Progress Circle */}
        <div className="relative w-48 h-48 mx-auto mb-8">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">
                {analysisProgress}%
              </div>
              <div className="text-sm text-secondary-text">
                Complete
              </div>
            </div>
          </div>
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="16"
              fill="none"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="url(#gradient)"
              strokeWidth="16"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 88}`}
              strokeDashoffset={`${
                2 * Math.PI * 88 * (1 - analysisProgress / 100)
              }`}
            />
            <defs>
              <linearGradient
                id="gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#B7FF24" />
                <stop offset="100%" stopColor="#1E90FF" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Progress Steps */}
        <div className="space-y-4 mb-8">
          {[
            { step: 1, label: "Preprocessing DICOM", threshold: 20 },
            { step: 2, label: "3D Tumor Segmentation", threshold: 50 },
            { step: 3, label: "Report Generation", threshold: 80 }
          ].map(({ step, label, threshold }) => (
            <div
              key={step}
              className={`flex items-center justify-between p-4 rounded-xl ${
                analysisProgress > threshold
                  ? "bg-accent/10 border border-accent/20"
                  : "bg-white/5"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    analysisProgress > threshold ? "bg-accent" : "bg-white/10"
                  }`}
                >
                  {analysisProgress > threshold ? (
                    <CheckCircle className="w-4 h-4 text-primary-bg" />
                  ) : (
                    <span className="text-xs">{step}</span>
                  )}
                </div>
                <span>{label}</span>
              </div>
              {analysisProgress > threshold && (
                <CheckCircle className="w-5 h-5 text-accent" />
              )}
            </div>
          ))}
        </div>

        <div className="text-sm text-secondary-text">
          <p className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Please wait while our AI analyzes the MRI scan...
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalysisSection;