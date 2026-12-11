import { useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { QrCode, Download, Copy, Check } from 'lucide-react'
import { Button, Card, EmptyState } from '../../components/ui'

function QrCard({ title, subtitle, targetUrl, filename }) {
  const containerRef = useRef(null)
  const [copied, setCopied] = useState(false)

  const handleDownload = () => {
    const canvas = containerRef.current?.querySelector('canvas')
    if (!canvas) return

    // Create a clean labeled PNG for printing at campus counters
    const exportCanvas = document.createElement('canvas')
    const padding = 24
    const headerHeight = 48
    exportCanvas.width = canvas.width + padding * 2
    exportCanvas.height = canvas.height + padding * 2 + headerHeight

    const ctx = exportCanvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height)

    ctx.fillStyle = '#172554'
    ctx.font = 'bold 15px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(title, exportCanvas.width / 2, 26)

    ctx.fillStyle = '#475569'
    ctx.font = '12px sans-serif'
    ctx.fillText(subtitle, exportCanvas.width / 2, 44)

    ctx.drawImage(canvas, padding, headerHeight + 8)

    const link = document.createElement('a')
    link.download = `${filename}.png`
    link.href = exportCanvas.toDataURL('image/png')
    link.click()
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(targetUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="flex flex-col items-center text-center gap-4">
      <div>
        <h4 className="font-bold text-slate-900">{title}</h4>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div
        ref={containerRef}
        className="sq-keep-light p-3 rounded-2xl bg-white border border-slate-200 shadow-xs"
      >
        <QRCodeCanvas value={targetUrl} size={180} level="M" />
      </div>

      <p className="text-[11px] text-slate-400 break-all line-clamp-2 px-2">
        {targetUrl}
      </p>

      <div className="flex items-center gap-2 w-full">
        <Button size="sm" fullWidth onClick={handleDownload}>
          <Download className="w-3.5 h-3.5" />
          Download PNG
        </Button>
        <Button size="sm" variant="outline" onClick={handleCopy}>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </Button>
      </div>
    </Card>
  )
}

export default function AdminQRCodes({ departments = [], counters = [] }) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  if (departments.length === 0 && counters.length === 0) {
    return (
      <EmptyState
        icon={QrCode}
        title="No Departments or Counters Yet"
        description="Add departments and counters first to generate printable QR codes."
      />
    )
  }

  return (
    <div className="space-y-8">
      {/* Department QR Codes */}
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Department QR Codes
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Scanning opens the SmartQ Campus queue join page pre-filtered to
            that department.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((d) => (
            <QrCard
              key={d.id}
              title={d.name}
              subtitle={`Department Code: ${d.code}`}
              targetUrl={`${origin}/queue?dept=${encodeURIComponent(d.id)}`}
              filename={`smartq-dept-${d.code || d.id}`}
            />
          ))}
        </div>
      </div>

      {/* Counter QR Codes */}
      {counters.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Counter-Specific QR Codes
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Print and place these directly on verification desks for instant
              counter check-in.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {counters.map((c) => (
              <QrCard
                key={c.id}
                title={`${c.name} (${c.counterNumber})`}
                subtitle={`${c.departmentName} • ${c.serviceType}`}
                targetUrl={`${origin}/queue?dept=${encodeURIComponent(c.departmentId)}&counter=${encodeURIComponent(c.id)}`}
                filename={`smartq-counter-${c.counterNumber || c.id}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
