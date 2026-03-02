// pages/doctor/components/ProgressSteps.jsx
import React from "react";
import { CheckCircle } from "lucide-react";

const ProgressSteps = ({ currentStep }) => {
  return (
    <div className="flex items-center justify-between max-w-3xl mt-8">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
              currentStep >= step
                ? "border-accent bg-accent text-primary-bg"
                : "border-white/20 text-secondary-text"
            }`}
          >
            {currentStep > step ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <span className="font-semibold">{step}</span>
            )}
          </div>
          <div className="ml-4">
            <p
              className={`font-medium ${
                currentStep >= step ? "text-white" : "text-secondary-text"
              }`}
            >
              {step === 1 && "Patient Info"}
              {step === 2 && "Upload Scan"}
              {step === 3 && "Analysis"}
              {step === 4 && "Complete"}
            </p>
          </div>
          {step < 4 && (
            <div
              className={`mx-6 w-20 h-1 ${
                currentStep > step ? "bg-accent" : "bg-white/20"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default ProgressSteps;