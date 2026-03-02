import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, AlertTriangle, ArrowLeft, Brain } from 'lucide-react';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-primary-bg flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#1E90FF]/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#F3B6C6]/10 rounded-full blur-3xl"></div>
        </div>

        {/* Main Card */}
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#F3B6C6] via-accent to-[#1E90FF] rounded-3xl blur-xl opacity-20"></div>
          
          <div className="relative bg-panel-bg/60 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-2xl">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#F3B6C6] to-accent rounded-full blur-lg"></div>
                <div className="relative w-20 h-20 bg-panel-bg rounded-full flex items-center justify-center border border-white/10">
                  <div className="relative">
                    <Shield className="w-10 h-10 text-[#F3B6C6]" />
                    <AlertTriangle className="absolute -top-2 -right-2 w-6 h-6 text-accent" />
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-[#F3B6C6] via-accent to-[#1E90FF] bg-clip-text text-transparent">
                Access Restricted
              </h1>
              <p className="text-secondary-text mb-4">
                You don't have permission to access this page. This area requires specific user privileges.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full text-sm">
                <Brain className="w-4 h-4 text-[#1E90FF]" />
                <span>SmartMRI Security System v2.4</span>
              </div>
            </div>

            {/* Security Details */}
            <div className="mb-8 p-4 bg-white/5 rounded-xl border border-white/10">
              <h3 className="font-medium mb-3 text-center">Security Protocol Active</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary-text">Access Level</span>
                  <span className="text-[#F3B6C6]">Insufficient</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary-text">User Role</span>
                  <span className="text-accent">Not Authorized</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary-text">Security Check</span>
                  <span className="text-[#2DD4BF]">Passed</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={() => navigate(-1)}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-[#1E90FF] to-[#2DD4BF] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-[#1E90FF]/20 transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
                Return to Previous Page
              </button>
              
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3.5 px-4 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
              >
                Back to Login
              </button>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-sm text-secondary-text">
                If you believe this is an error, please contact your system administrator.
                <br />
                <span className="text-xs opacity-60">Security ID: SYS-403-{Date.now().toString().slice(-6)}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="mt-8 flex justify-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#F3B6C6] rounded-full animate-pulse"></div>
            <span className="text-xs text-secondary-text">Authentication Required</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
            <span className="text-xs text-secondary-text">Role-Based Access</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#1E90FF] rounded-full animate-pulse"></div>
            <span className="text-xs text-secondary-text">HIPAA Protected</span>
          </div>
        </div>
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .relative:nth-child(1) {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Unauthorized;