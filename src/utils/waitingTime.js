export function sortQueueTokens(tokens = []) {
  return [...tokens].sort((a, b) => {
    const priDiff = (b.priorityLevel || 0) - (a.priorityLevel || 0)
    if (priDiff !== 0) return priDiff
    return (a.sequenceNumber || 0) - (b.sequenceNumber || 0)
  })
}

// Uses historical completed tokens when >= 3 samples exist;
// otherwise falls back to the admin-configured default average service time.
export function getEffectiveAvgServiceTime(
  queueTokens = [],
  configuredDefault = 2.5
) {
  const fallback = Number(configuredDefault) > 0 ? Number(configuredDefault) : 2.5
  const completed = queueTokens.filter(
    (t) => t.status === 'completed' && t.calledAt && t.completedAt
  )

  if (completed.length < 3) return fallback

  let totalMinutes = 0
  let validCount = 0
  completed.forEach((t) => {
    const start =
      typeof t.calledAt.toDate === 'function'
        ? t.calledAt.toDate()
        : new Date(t.calledAt)
    const end =
      typeof t.completedAt.toDate === 'function'
        ? t.completedAt.toDate()
        : new Date(t.completedAt)
    const mins = (end.getTime() - start.getTime()) / 60000
    if (mins > 0 && mins < 120) {
      totalMinutes += mins
      validCount += 1
    }
  })

  if (validCount < 3) return fallback
  return Math.max(0.5, Number((totalMinutes / validCount).toFixed(1)))
}

// Calculates estimated waiting time in minutes.
// Formula: Number of Students Ahead * Average Service Time (minutes)
export function calculateEstimatedWaitMinutes(
  studentsAhead,
  avgServiceTimeMinutes = 2.5
) {
  const ahead = Math.max(0, Number(studentsAhead) || 0)
  const avg = Number(avgServiceTimeMinutes) > 0 ? Number(avgServiceTimeMinutes) : 2.5
  return Math.round(ahead * avg)
}

export function formatEstimatedWait(minutes) {
  if (minutes <= 0) return 'Your turn is next (~0 mins)'
  if (minutes < 60) return `~${minutes} min${minutes === 1 ? '' : 's'}`
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `~${hrs}h ${mins}m` : `~${hrs}h`
}
