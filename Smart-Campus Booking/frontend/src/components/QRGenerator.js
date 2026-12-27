import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';
import { Html5QrcodeSupportedFormats } from 'html5-qrcode';
import api from '../services/api';

const QRGenerator = ({ bookingId }) => {
  const [qrUrl, setQrUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (bookingId) {
      generateQR();
    }
  }, [bookingId]);

  const generateQR = async () => {
    if (!bookingId) return;
    setLoading(true);
    try {
const res = await api.get(`/qr/${bookingId}`);
      setQrUrl(res.data.qrUrl);
    } catch (err) {
      console.error('QR gen error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!qrUrl) {
    return (
      <div className="text-center p-12 text-gray-500">
        No active booking QR
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
      <h3 className="text-xl font-bold mb-4 text-center">Your Check-in QR</h3>
      <div className="flex flex-col items-center">
        <img src={qrUrl} alt="QR Code" className="w-48 h-48 rounded-xl shadow-2xl mb-4" />
        <p className="text-sm text-gray-600 text-center">Save and scan at hall entrance</p>
        <button onClick={generateQR} className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition">
          Refresh QR
        </button>
      </div>
    </div>
  );
};

export default QRGenerator;

