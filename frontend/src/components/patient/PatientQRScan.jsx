import React, { useState, useEffect } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { X, Camera, AlertCircle, Zap, Target, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PatientQRScan({ onClose, onScan }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState('');
  const [isScanning, setIsScanning] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [facingMode, setFacingMode] = useState('user');
  const [debugLogs, setDebugLogs] = useState([]);

  // Check camera permissions on mount
  useEffect(() => {
    const checkCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setError('Camera API not supported in this browser');
          setHasPermission(false);
          setIsLoading(false);
          return;
        }

        // Try to access camera with proper constraints
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
        
        console.log('✅ Camera access granted');
        stream.getTracks().forEach(track => track.stop());
        
        setHasPermission(true);
        setError('');
        setIsLoading(false);
        
      } catch (err) {
        console.error('Camera error:', err);
        
        let errorMessage = 'Camera access failed';
        if (err.name === 'NotAllowedError') {
          errorMessage = 'Camera permission denied. Please allow camera access in browser settings.';
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'No camera found on this device.';
        } else if (err.name === 'NotReadableError') {
          errorMessage = 'Camera is currently in use by another application.';
        } else if (err.name === 'OverconstrainedError') {
          errorMessage = 'Camera constraints could not be satisfied.';
        }
        
        setError(errorMessage);
        setHasPermission(false);
        setIsLoading(false);
      }
    };

    checkCamera();
  }, []);

  const addDebugLog = (message) => {
    console.log(message);
    setDebugLogs(prev => [...prev.slice(-5), `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const handleScan = (result) => {
    addDebugLog(`🔍 Scanner callback triggered with: ${result}`);
    
    if (result) {
      
      const resultFinal=result[0];

      const qrdata=resultFinal.rawValue;
      addDebugLog(`✅ QR Code detected: ${qrdata}`);
      setIsScanning(false);
      console.log(qrdata);

      
      
      try {
        let pId;
        
        // Try to parse as JSON
        try {
          const parsed = JSON.parse(qrdata);
          addDebugLog('Parsed JSON:',parsed);
          pId = parsed.patientId || parsed.id || parsed.patient_id || qrdata;
        } catch {
          addDebugLog(`⚠️ Not JSON, using raw text`);
           pId=qrdata.trim(); 
        }
        
        addDebugLog(`📋 Extracted patient ID: ${pId}`);
        
        if (pId && pId.length > 0) {
          toast.success('Patient QR code scanned successfully!');
          onScan(pId);
          
        } else {
          toast.error('Invalid QR code: No patient ID found');
          setIsScanning(true); // Resume scanning
        }
      } catch (err) {
        toast.error('Error processing QR code');
        console.error('QR processing error:', err);
        setIsScanning(true);
      }
    }else{
        addDebugLog(`⚠️ No rawValue found in result`);
        setIsScanning(true);
    }
  };

  const handleError = (err) => {
    console.error('QR Scanner error:', err);
    
    // Don't show "No QR code" errors
    if (err.message && err.message.includes('No QR code found')) {
      addDebugLog('🔍 Scanning... (no QR found yet)');
      return;
    }
    
    addDebugLog(`❌ Scanner error: ${err.message}`);
    setError(err.message || 'Scanner encountered an error');
    setIsScanning(false);
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
    setError('');
    setIsScanning(true);
    addDebugLog(`🔄 Switching camera to: ${facingMode === 'environment' ? 'user' : 'environment'}`);
  };

  const retryScanner = () => {
    setError('');
    setIsScanning(true);
    setIsLoading(true);
    
    // Re-check permissions
    setTimeout(() => {
      setIsLoading(false);
    }, 100);
  };

  return (
    <div className="fixed inset-0 z-50">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="absolute inset-0 flex items-center justify-center p-2">
        <div 
          className="relative bg-gradient-to-br from-[#1E3A8A] to-[#1E3A8A]/60 border border-[#1E3A8A] rounded-2xl shadow-2xl w-1/2 max-w-sm overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative p-2 border-b border-white/10">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5" />
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Scan Patient QR Code
                  </h2>
                  <p className="text-sm text-secondary-text/50 mt-1">
                    {debugLogs.length > 0 ? debugLogs[debugLogs.length - 1] : 'Position QR code within frame'}
                  </p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors group"
                aria-label="Close scanner"
              >
                <X className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            {/* Camera Loading/Error States */}
            {isLoading ? (
              <div className="aspect-square rounded-xl bg-gray-900/50 border border-gray-800 flex flex-col items-center justify-center">
                <div className="relative">
                  <div className="w-10 h-10 border-4 border-blue-500/30 rounded-full" />
                  <div className="absolute inset-0 w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
                <p className="mt-4 text-secondary-text font-medium">Initializing camera...</p>
                <p className="text-sm text-gray-500 mt-2">Requesting camera permissions</p>
              </div>
            ) : error || hasPermission === false ? (
              <div className="aspect-square rounded-xl bg-gradient-to-br from-gray-900 to-black border-2 border-red-500/30 flex flex-col items-center justify-center p-2">
                <div className="relative mb-2">
                  <AlertCircle className="w-16 h-16 text-red-500" />
                  <div className="absolute inset-0 animate-ping opacity-20">
                    <AlertCircle className="w-16 h-16 text-red-500" />
                  </div>
                </div>
                <p className="text-red-400 text-center font-medium mb-2">
                  {error || 'Camera access required'}
                </p>
                <p className="text-secondary-text/40 text-center text-sm mb-2">
                  Please ensure camera permissions are granted and try again
                </p>
                <button
                  onClick={retryScanner}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-blue-500/25"
                >
                  Retry Camera Access
                </button>
              </div>
            ) : (
              /* Scanner Active */
              <div className="relative">
                {/* Scanner Container with Frame */}
                <div className="relative rounded-xl overflow-hidden border-2 border-blue-500/50 shadow-2xl shadow-blue-500/10">
                  {isScanning ? (
                    <Scanner
                      // FIXED: Use onScan instead of onDecode
                      onScan={(result) => {
                        console.log('QR detected via onScan:', result);
                        handleScan(result);
                      }}
                      onError={(err) => {
                        console.error('Scanner error:', err);
                        handleError(err);
                      }}
                      // FIXED: Correct constraints format
                      constraints={{
                        video: {
                          facingMode: facingMode,
                          width: { ideal: 1280 },
                          height: { ideal: 720 }
                        }
                      }}
                      scanDelay={1500}
                      styles={{
                        container: {
                          width: '100%',
                          aspectRatio: '1',
                          backgroundColor: '#000',
                        },
                        video: {
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                        }
                      }}
                    />
                  ) : (
                    /* Scan Complete State */
                    <div className="aspect-square bg-black flex items-center justify-center">
                      <div className="text-center p-8">
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        </div>
                        <p className="text-green-400 font-semibold mb-2">QR Code Scanned!</p>
                        <p className="text-gray-400 text-sm">Processing patient information...</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Camera Controls */}
                <div className="flex justify-center gap-4 mt-2">
                  <button
                    onClick={toggleCamera}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    Switch Camera
                  </button>
                  
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-blue-400" />
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">Center QR Code</h4>
                <p className="text-xs text-gray-400">Align within the frame</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Zap className="w-6 h-6 text-purple-400" />
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">Good Lighting</h4>
                <p className="text-xs text-gray-400">Face toward light</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Shield className="w-6 h-6 text-green-400" />
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">Hold Steady</h4>
                <p className="text-xs text-gray-400">20-30cm from camera</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}