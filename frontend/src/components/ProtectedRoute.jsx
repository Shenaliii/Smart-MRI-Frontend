import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#050726] to-[#0D1B3D]">
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#1E90FF] via-[#2DD4BF] to-[#D9F42E] rounded-2xl blur-lg opacity-20"></div>
          <div className="relative bg-[#1F3C88]/40 backdrop-blur-sm p-8 rounded-2xl border border-white/10">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-white/10 border-t-[#D9F42E] rounded-full animate-spin"></div>
                <Shield className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-[#D9F42E]" />
              </div>
              <div className="text-center">
                <h3 className="font-medium mb-1 text-white">Verifying Access</h3>
                <p className="text-sm text-[#CBD5E1]">Checking authentication credentials...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;