export function formatScore(score: number, maxScore = 10) {
  return `${score.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}/${maxScore}`
}
