// Bar widths from zero, with the largest value filling the width.
export const scaleWidth = (values: number[], width: number) => {
  const max = Math.max(...values)
  return (value: number) => (value / max) * width
}
