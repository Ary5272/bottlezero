import { localDay } from './date'

const DROP = 'M0 -12 C 7 -2, 9 4, 0 12 C -9 4, -7 -2, 0 -12 Z'
const SANS = '"Atkinson Hyperlegible Next Variable", "Segoe UI", sans-serif'
const DISPLAY = '"Fraunces Variable", Georgia, serif'

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function fitFont(ctx, text, weight, max, maxWidth) {
  let size = max
  do {
    ctx.font = `${weight} ${size}px ${DISPLAY}`
    if (ctx.measureText(text).width <= maxWidth) return size
    size -= 10
  } while (size > 60)
  return size
}

function drawCard({ bottles, plasticKg, co2Kg, moneySaved, streak }) {
  const S = 1080
  const canvas = document.createElement('canvas')
  canvas.width = S
  canvas.height = S
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#0a7d57'
  ctx.fillRect(0, 0, S, S)

  ctx.save()
  ctx.translate(880, 340)
  ctx.scale(22, 22)
  ctx.globalAlpha = 0.07
  ctx.fillStyle = '#ffffff'
  ctx.fill(new Path2D(DROP))
  ctx.restore()

  rr(ctx, 72, 72, 96, 96, 26)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.save()
  ctx.translate(120, 122)
  ctx.scale(2.9, 2.9)
  ctx.fillStyle = '#0e9f6e'
  ctx.fill(new Path2D(DROP))
  ctx.restore()

  ctx.fillStyle = '#ffffff'
  ctx.font = `700 58px ${SANS}`
  ctx.textBaseline = 'middle'
  ctx.fillText('BottleZero', 196, 122)

  ctx.textAlign = 'center'
  ctx.globalAlpha = 0.85
  ctx.font = `700 40px ${SANS}`
  ctx.fillText('Single-use bottles avoided', S / 2, 330)
  ctx.globalAlpha = 1

  const countText = Number(bottles).toLocaleString()
  const countSize = fitFont(ctx, countText, 800, 230, S - 160)
  ctx.font = `800 ${countSize}px ${DISPLAY}`
  ctx.fillText(countText, S / 2, 480)

  const stats = [
    [`${plasticKg} kg`, 'plastic avoided'],
    [`${co2Kg} kg`, 'CO₂ prevented'],
    [`$${moneySaved}`, 'money saved'],
  ]
  const pw = 288
  const gap = 24
  const startX = (S - (pw * 3 + gap * 2)) / 2
  stats.forEach(([value, label], i) => {
    const x = startX + i * (pw + gap)
    if (i > 0) {
      ctx.globalAlpha = 0.35
      ctx.fillRect(x - gap / 2 - 1, 630, 2, 130)
      ctx.globalAlpha = 1
    }
    ctx.font = `800 50px ${DISPLAY}`
    ctx.fillText(value, x + pw / 2, 675)
    ctx.globalAlpha = 0.85
    ctx.font = `400 28px ${SANS}`
    ctx.fillText(label, x + pw / 2, 730)
    ctx.globalAlpha = 1
  })

  if (streak > 1) {
    ctx.font = `700 36px ${SANS}`
    ctx.fillText(`${streak}-day streak and counting`, S / 2, 850)
  }

  ctx.globalAlpha = 0.75
  ctx.font = `400 30px ${SANS}`
  ctx.fillText('bottlezero.vercel.app', S / 2, 980)
  ctx.globalAlpha = 1

  return canvas
}

export async function shareImpactCard(stats) {
  try {
    if (document.fonts?.load) {
      await Promise.all([
        document.fonts.load(`800 100px ${DISPLAY}`),
        document.fonts.load(`700 36px ${SANS}`),
      ]).catch(() => {})
    }
    const canvas = drawCard(stats)
    const blob = await new Promise(res => canvas.toBlob(res, 'image/png'))
    if (!blob) return 'failed'
    const file = new File([blob], `bottlezero-impact-${localDay()}.png`, { type: 'image/png' })

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'My BottleZero impact',
          text: `${stats.bottles} single-use bottles avoided with BottleZero`,
        })
        return 'shared'
      } catch (e) {
        if (e.name === 'AbortError') return 'cancelled'
      }
    }

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    return 'downloaded'
  } catch {
    return 'failed'
  }
}
