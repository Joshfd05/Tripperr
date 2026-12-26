import { Download, Share2, X } from 'lucide-react'
import { canSharePdf, downloadPdf, sharePdf } from '../lib/reportFile'

type ReportSheetProps = {
  blob: Blob
  filename: string
  onClose: () => void
  onError: (message: string) => void
}

export function ReportSheet({ blob, filename, onClose, onError }: ReportSheetProps) {
  const shareAvailable = canSharePdf(blob, filename)

  async function handleShare() {
    try {
      await sharePdf(blob, filename)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      onError(error instanceof Error ? error.message : 'Could not share the PDF.')
    }
  }

  function handleDownload() {
    try {
      downloadPdf(blob, filename)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not download the PDF.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-0 sm:items-center sm:px-4">
      <button type="button" className="absolute inset-0" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-t-3xl border border-line bg-navy p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-palladian">Report ready</h2>
            <p className="mt-1 text-xs text-oatmeal">{filename}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-abyss text-oatmeal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-sm text-oatmeal">
          On a phone, use Share to save the PDF to Files or send it to WhatsApp. Download keeps a
          copy on this device.
        </p>

        <div className="grid gap-2">
          {shareAvailable ? (
            <button
              type="button"
              onClick={() => void handleShare()}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-flame text-sm font-semibold text-abyss"
            >
              <Share2 className="h-4 w-4" />
              Share PDF
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleDownload}
            className={`flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold ${
              shareAvailable
                ? 'border border-line bg-abyss text-palladian'
                : 'bg-flame text-abyss'
            }`}
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  )
}
