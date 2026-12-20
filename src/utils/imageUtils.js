// Center-crops to a square and shrinks to `size` px, entirely in the browser.
// A 6MB phone photo becomes about 30KB, so uploads are fast and storage stays cheap.
export async function resizeToSquareJpeg(file, size = 256) {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - side) / 2
  const sy = (bitmap.height - side) / 2

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  // JPEG has no transparency, so transparent PNGs get our surface colour instead of black.
  ctx.fillStyle = '#202530'
  ctx.fillRect(0, 0, size, size)
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size)
  bitmap.close?.()

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not process image'))),
      'image/jpeg',
      0.9,
    )
  })
}