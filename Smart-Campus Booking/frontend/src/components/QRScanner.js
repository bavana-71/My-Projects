import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../services/api';

const QRScanner = ({ onScanSuccess }) => {
  const scannerRef = useRef(null);
  const scannerIsReady = useRef(false);
  const [scanResult, setScanResult] = useState(null);
  const [status, setStatus] = useState('scanning'); // scanning, success, expired

  useEffect(() => {
    if (!scannerIsReady.current) {
      const html5QrcodeScanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: {width: 250, height: 250} },
        false
      );
      html5QrcodeScanner.render(handleScanSuccess, onScanFailure);
      scannerRef.current = html5QrcodeScanner;
      scannerIsReady.current = true;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  const handleScanSuccess = (decodedText) => {
    try {
      const parsed = JSON.parse(decodedText);
      api.post('/api/checkin/checkin', { qrData: decodedText }).then((res) => {
        setStatus('success');
        setScanResult(res.data.msg);
        onScanSuccess && onScanSuccess(res.data.booking, res.data.msg);
      }).catch((err) => {
        setStatus('error');
        setScanResult(err.response?.data?.msg || 'Invalid QR or expired');
      });

    } catch (err) {
      setStatus('error');
      setScanResult('Invalid QR format');
    }
  };

  const onScanFailure = (error) => {
    // Silent fail
  };

  if (status === 'success') {
    return (
      <div className="bg-emerald-50 p-6 rounded-lg shadow-lg border border-emerald-200 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-emerald-500 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-emerald-800 mb-2">Check-in Success!</h3>
        <p className="text-emerald-700">{scanResult}</p>
        <button onClick={() => setStatus('scanning')} className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition">
          Scan Another
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl shadow-lg border">
      <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Scan QR to Check-in ⏳</h3>
      <div id="reader" style={{ width: '100%', maxWidth: '350px', margin: '0 auto' }} />
      {scanResult && status === 'error' && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
          {scanResult}
        </div>
      )}
    </div>
  );
};

export default QRScanner;
