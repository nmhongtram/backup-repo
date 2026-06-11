export function confidenceTone(value: number) {
  if (value >= 90) return 'success'
  if (value >= 70) return 'warning'
  return 'danger'
}
