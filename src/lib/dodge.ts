export type Circle = { x: number; y: number; r: number }

type Options = { r: number; size: number; margin?: number; gap?: number; obstacles?: Circle[] }

// Moves pins apart until none touch each other, an obstacle or the round
// frame. Each starts on its true spot and is drawn back towards it while
// the crowd settles, so a pin with room around it does not move.
export function dodge<T extends { x: number; y: number }>(
  anchors: T[],
  { r, size, margin = 1, gap = 1.6, obstacles = [] }: Options,
) {
  const pins = anchors.map((a, i) => ({ anchor: a, x: a.x + Math.cos(i * 2.4) * 0.01, y: a.y + Math.sin(i * 2.4) * 0.01 }))
  const apart = 2 * r + gap
  const inside = size / 2 - r - margin

  for (let step = 0; step < 3000; step++) {
    const pull = step < 1500 ? 0.03 : 0
    let moved = false
    for (const p of pins) {
      p.x += (p.anchor.x - p.x) * pull
      p.y += (p.anchor.y - p.y) * pull
    }
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        const dx = pins[j].x - pins[i].x
        const dy = pins[j].y - pins[i].y
        const d = Math.hypot(dx, dy) || 1e-6
        if (d >= apart - 0.01) continue
        const push = (apart - d) / 2 / d
        pins[i].x -= dx * push
        pins[i].y -= dy * push
        pins[j].x += dx * push
        pins[j].y += dy * push
        moved = true
      }
    }
    for (const p of pins) {
      for (const o of obstacles) {
        const dx = p.x - o.x
        const dy = p.y - o.y
        const d = Math.hypot(dx, dy) || 1e-6
        const clear = o.r + r + gap
        if (d >= clear - 0.01) continue
        p.x = o.x + (dx / d) * clear
        p.y = o.y + (dy / d) * clear
        moved = true
      }
      const dx = p.x - size / 2
      const dy = p.y - size / 2
      const d = Math.hypot(dx, dy)
      if (d > inside + 0.01) {
        p.x = size / 2 + (dx / d) * inside
        p.y = size / 2 + (dy / d) * inside
        moved = true
      }
    }
    if (!moved && !pull) break
  }
  return pins.map((p) => ({
    ...p.anchor,
    cx: p.x,
    cy: p.y,
    shifted: Math.hypot(p.x - p.anchor.x, p.y - p.anchor.y) > r * 0.8,
  }))
}
