export function pdfFile(blob: Blob, filename: string): File {
  return new File([blob], filename, { type: 'application/pdf' })
}

export function canSharePdf(blob: Blob, filename: string): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false
  const file = pdfFile(blob, filename)
  return typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false
}

export async function sharePdf(blob: Blob, filename: string): Promise<void> {
  const file = pdfFile(blob, filename)
  await navigator.share({
    files: [file],
    title: filename,
    text: 'Tripperr trip report',
  })
}

export function downloadPdf(blob: Blob, filename: string): void {
  const fileBlob = new Blob([blob], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(fileBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
