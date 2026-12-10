/*
 * Đọc cấp sao của 2 material từ màu trong dòng "Crafting Materials" của trang Crafter: [✫✫✫] với sao vàng = đã chọn,
 * sao xám = chưa. Tìm các vạch dọc mảnh màu vàng có gạch ngang ở 2 đầu (đúng hình ngoặc [ và ]), ghép cặp 2 ngoặc
 * cùng chiều cao nằm cách nhau vừa 3 sao, chia khoảng giữa thành 3 sao (sao là nét viền, không tô kín) và đếm sao vàng.
 * Chỉ nhận đúng dạng (ngoặc + 3 sao, sao vàng đứng trước sao xám) nên nút, icon hay chữ màu vàng khác không bị nhầm.
 * Trả về cấp của 2 dòng liền nhau đầu tiên từ trên xuống, không đủ thì null.
 */
export type Pixels = { px: Uint8ClampedArray; W: number; H: number }

const GOLD = 1
const GRAY = 2

function classify(r: number, g: number, b: number, grayMin: number): number {
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  if (mx < 60) return 0
  const sat = (mx - mn) / mx
  if (sat >= 0.4 && mx >= 90 && b === mn) {
    const hue = r >= g ? (60 * (g - b)) / (mx - mn) : 60 * (2 + (b - r) / (mx - mn))
    if (hue >= 30 && hue <= 70) return GOLD
  }
  if (sat < 0.25 && mx >= grayMin && mx < 170) return GRAY
  return 0
}

function background({ px, W, H }: Pixels): number {
  const tally = new Map<number, number>()
  const step = Math.max(1, Math.floor((W * H) / 40000))
  for (let i = 0; i < W * H; i += step) {
    const v = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])
    tally.set(v, (tally.get(v) ?? 0) + 1)
  }
  return [...tally].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0
}

export function readStarTiers(pix: Pixels): number[] | null {
  const { px, W, H } = pix
  const grayMin = background(pix) + 25
  const kind = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) kind[i] = classify(px[i * 4], px[i * 4 + 1], px[i * 4 + 2], grayMin)

  const bars: Bar[] = []
  for (let x = 0; x < W; x++) {
    let y = 0
    while (y < H) {
      if (kind[y * W + x] !== GOLD) {
        y++
        continue
      }
      const y0 = y
      while (y < H && kind[y * W + x] === GOLD) y++
      if (y - y0 < 8) continue
      const prev = bars.find((b) => b.x1 >= x - 1 && Math.abs(b.y0 - y0) <= 2 && Math.abs(b.y1 - (y - 1)) <= 2)
      if (prev) prev.x1 = x
      else bars.push({ x0: x, x1: x, y0, y1: y - 1 })
    }
  }

  const gold = (x: number, y: number) => x >= 0 && x < W && y >= 0 && y < H && kind[y * W + x] === GOLD
  const thin = (b: Bar) => b.x1 - b.x0 + 1 <= Math.max(4, (b.y1 - b.y0 + 1) * 0.25)
  const ticks = (b: Bar, dir: 1 | -1) => {
    const edge = dir === 1 ? b.x1 : b.x0
    const hit = (ys: number[]) => ys.some((y) => [1, 2].some((d) => gold(edge + d * dir, y)))
    return hit([b.y0 - 1, b.y0, b.y0 + 1]) && hit([b.y1 + 1, b.y1, b.y1 - 1])
  }
  const opens = bars.filter((b) => thin(b) && ticks(b, 1))
  const closes = bars.filter((b) => thin(b) && ticks(b, -1))

  const found: { x0: number; x1: number; y0: number; y1: number; tier: number }[] = []
  for (const a of opens) {
    const h = a.y1 - a.y0 + 1
    const b = closes
      .filter((o) => o.x0 > a.x1 + h * 2 && o.x0 < a.x1 + h * 4 && Math.abs(o.y0 - a.y0) <= 2 && Math.abs(o.y1 - a.y1) <= 2)
      .sort((p, q) => p.x0 - q.x0)[0]
    const tier = b ? readStars(kind, W, a.x1 + 1, b.x0, a.y0, a.y1) : null
    if (tier) found.push({ x0: a.x0, x1: b.x1, y0: a.y0, y1: a.y1, tier })
  }
  const inside = (p: Box, q: Box) => p !== q && p.x0 >= q.x0 && p.x1 <= q.x1 && p.y0 >= q.y0 - 2 && p.y1 <= q.y1 + 2
  const lines = found.filter((p) => !found.some((q) => inside(p, q))).sort((p, q) => p.y0 - q.y0)
  for (let i = 0; i + 1 < lines.length; i++) {
    const h = lines[i].y1 - lines[i].y0 + 1
    const gap = lines[i + 1].y0 - lines[i].y0
    if (gap >= h * 1.1 && gap <= h * 3) return [lines[i].tier, lines[i + 1].tier]
  }
  return null
}

type Box = { x0: number; x1: number; y0: number; y1: number }
type Bar = Box

function readStars(kind: Uint8Array, W: number, a: number, b: number, y0: number, y1: number): number | null {
  const width = b - a
  const h = y1 - y0 + 1
  const marks: number[] = []
  for (let s = 0; s < 3; s++) {
    let gold = 0
    let gray = 0
    for (let x = a + Math.round((width * s) / 3); x < a + Math.round((width * (s + 1)) / 3); x++) {
      for (let y = y0; y <= y1; y++) {
        const k = kind[y * W + x]
        if (k === GOLD) gold++
        else if (k === GRAY) gray++
      }
    }
    const area = (width / 3) * h
    if (gold + gray < area * 0.05 || gold + gray > area * 0.6) return null
    if (gold >= gray * 2) marks.push(GOLD)
    else if (gray >= gold * 2) marks.push(GRAY)
    else return null
  }
  const tier = marks.filter((m) => m === GOLD).length
  return tier >= 1 && marks.every((m, k) => (k < tier ? m === GOLD : m === GRAY)) ? tier : null
}
