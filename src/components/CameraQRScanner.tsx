'use client'
import { useEffect, useRef, useState } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'

interface CameraQRScannerProps {
  onScanSuccess: (result: string) => void
  onScanError?: (error: string) => void
  isScanning: boolean
  onToggleScanning: () => void
}

export default function CameraQRScanner({
  onScanSuccess,
  onScanError,
  isScanning,
  onToggleScanning
}: CameraQRScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)

  useEffect(() => {
    if (isScanning) {
      // Initialize scanner
      scannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          showTorchButtonIfSupported: true,
          showZoomSliderIfSupported: true,
        },
        false
      )

      scannerRef.current.render(
        (decodedText) => {
          onScanSuccess(decodedText)
          onToggleScanning() // Stop scanning after successful scan
        },
        (error) => {
          // Only log actual errors, not "NotFoundException" which is normal
          if (!error.includes('NotFoundException')) {
            onScanError?.(error)
          }
        }
      )
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error)
        scannerRef.current = null
      }
    }
  }, [isScanning, onScanSuccess, onScanError, onToggleScanning])

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium">Camera QR Scanner</h3>
        <button
          onClick={onToggleScanning}
          className={`px-4 py-2 rounded-md text-sm font-medium ${
            isScanning
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {isScanning ? '📹 Stop Camera' : '📷 Start Camera'}
        </button>
      </div>

      {isScanning ? (
        <div className="border rounded-lg p-4 bg-zinc-50">
          <div id="qr-reader" className="w-full" />
          <p className="text-xs text-zinc-600 mt-2 text-center">
            Point your camera at a QR code to scan
          </p>
        </div>
      ) : (
        <div className="border rounded-lg p-8 bg-zinc-50 text-center">
          <div className="text-4xl mb-2">📷</div>
          <p className="text-sm text-zinc-600">Click "Start Camera" to begin QR scanning</p>
          <p className="text-xs text-zinc-500 mt-1">
            Camera permission required for scanning
          </p>
        </div>
      )}
    </div>
  )
}
