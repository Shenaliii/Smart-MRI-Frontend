import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function PatientQRReader({ onClose, onScan }) {
  const qrRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const qrRegionId = 'qr-reader';

    html5QrCodeRef.current = new Html5Qrcode(qrRegionId);

    Html5Qrcode.getCameras()
      .then((devices) => {
        if (!devices || devices.length === 0) {
          throw new Error('No camera found');
        }

        const backCamera =
          devices.find(d => d.label.toLowerCase().includes('back')) || devices[0];

        setIsScanning(true);
        
        return html5QrCodeRef.current.start(
          backCamera.id,
          {
            fps: 10,
            qrbox: 250,
            focusMode: 'continuous'
          },
          (decodedText) => {
            // Check if already scanning to prevent duplicate handling
            if (isScanning) {
              handleScanSuccess(decodedText);
            }
          },
          (errorMessage) => {
            console.log('QR scanning error:', errorMessage);
          }
        );
      })
      .catch(err => {
        console.error('QR camera error:', err);
        setIsScanning(false);
      });

    return () => {
      // Cleanup on unmount
      handleCleanup();
    };
  }, []);

  const handleScanSuccess = async (decodedText) => {
    if (!isScanning) return;
    
    setIsScanning(false);
    
    try {
      if (html5QrCodeRef.current?.isScanning) {
        await html5QrCodeRef.current.stop();
      }
      
      onScan?.(decodedText);
      onClose?.();
    } catch (err) {
      console.error('Error stopping scanner:', err);
      // Still call callbacks even if stop fails
      onScan?.(decodedText);
      onClose?.();
    }
  };

  const handleCleanup = async () => {
    setIsScanning(false);
    
    try {
      if (html5QrCodeRef.current?.isScanning) {
        await html5QrCodeRef.current.stop();
      }
    } catch (err) {
      console.warn('Error during cleanup:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-panel-bg rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Scan Patient QR Code</h2>
          <button
            onClick={async () => {
              await handleCleanup();
              onClose?.();
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
          >
            ✕
          </button>
        </div>

        <div
          id="qr-reader"
          ref={qrRef}
          className="w-full aspect-square"
        />

        <p className="text-center text-secondary-text text-sm mt-4">
          Align the QR code clearly within the frame
        </p>
        
        {!isScanning && (
          <div className="text-center mt-2 text-yellow-500 text-sm">
            Camera initializing...
          </div>
        )}
      </div>
    </div>
  );
}