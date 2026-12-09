import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { Camera, Upload, StopCircle, QrCode } from 'lucide-react'
import { Alert, Button, Card } from '../../components/ui'

export default function QrScannerPage() {
  const navigate = useNavigate()
  const scannerRef = useRef(null)
  const fileInputRef = useRef(null)

  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop()
        }
        await scannerRef.current.clear()
      } catch {
        // Ignore cleanup errors
      }
      scannerRef.current = null
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  const handleDecodedText = async (decodedText) => {
    await stopCamera()
    try {
      const parsed = new URL(decodedText, window.location.origin)
      if (parsed.pathname.includes('/queue')) {
        navigate(`${parsed.pathname}${parsed.search}`)
        return
      }
      setError(
        'This QR code is not a valid SmartQ Campus queue link.'
      )
    } catch {
      setError('Could not read a valid queue URL from this QR code.')
    }
  }

  const startCamera = async () => {
    setError('')
    try {
      const html5Qr = new Html5Qrcode('smartq-qr-reader')
      scannerRef.current = html5Qr
      setScanning(true)

      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          handleDecodedText(decodedText)
        },
        () => {}
      )
    } catch (err) {
      setScanning(false)
      setError(
        err?.message ||
          'Unable to access camera. You can upload a QR image instead.'
      )
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    await stopCamera()

    try {
      const html5Qr = new Html5Qrcode('smartq-qr-file-reader')
      const decoded = await html5Qr.scanFile(file, true)
      await html5Qr.clear()
      await handleDecodedText(decoded)
    } catch {
      setError(
        'No valid QR code found in the selected image. Please try a clearer image.'
      )
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-blue-900 flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Scan Campus Queue QR Code
            </h2>
            <p className="text-xs text-slate-500">
              Point your camera at a department or counter QR code, or upload a
              QR image.
            </p>
          </div>
        </div>

        {error && (
          <Alert type="error" className="mb-4">
            {error}
          </Alert>
        )}

        <div
          id="smartq-qr-reader"
          className="w-full rounded-2xl overflow-hidden bg-slate-900/5 border border-slate-200 min-h-[240px] flex items-center justify-center"
        >
          {!scanning && (
            <div className="text-center p-6 text-slate-500 text-sm">
              Camera preview will appear here when scanning starts.
            </div>
          )}
        </div>
        <div id="smartq-qr-file-reader" className="hidden" />

        <div className="flex flex-wrap items-center gap-3 mt-5">
          {!scanning ? (
            <Button onClick={startCamera}>
              <Camera className="w-4 h-4" />
              Start Camera Scan
            </Button>
          ) : (
            <Button variant="danger" onClick={stopCamera}>
              <StopCircle className="w-4 h-4" />
              Stop Camera
            </Button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4" />
            Upload QR Image
          </Button>
        </div>
      </Card>
    </div>
  )
}
