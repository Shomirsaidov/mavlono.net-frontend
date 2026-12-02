// Reads an image file and returns a downscaled JPEG data URL (longest side <= max px).
// Keeps uploads small so profile photos upload quickly and stay well under server limits.
export function fileToResizedDataUrl(file, max = 800, quality = 0.88) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('Файл бояд акс бошад'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Хондани файл ноком шуд'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Аксро кушода нашуд'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
