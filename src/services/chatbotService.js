import {
  calculateEstimatedWaitMinutes,
  formatEstimatedWait,
} from '../utils/waitingTime.js'

/**
 * Generates an FAQ + authenticated-student-aware response.
 * Structured cleanly so an optional server-side LLM provider can be plugged in later.
 */
export function generateAssistantReply({
  input,
  userProfile,
  activeToken,
  queueTokens = [],
  campusSettings = {},
  liveQueues = [],
}) {
  const q = (input || '').toLowerCase().trim()
  const isStudent = userProfile?.role === 'student'

  // 1. Student-specific live token & queue lookup (authenticated student only)
  if (
    q.includes('my token') ||
    q.includes('my status') ||
    q.includes('my position') ||
    q.includes('students ahead') ||
    q.includes('my counter') ||
    q.includes('my wait') ||
    q.includes('where am i')
  ) {
    if (!userProfile) {
      return 'Please sign in to your Student account first so I can safely check your active token and live queue position.'
    }
    if (!isStudent) {
      return 'Live token lookup is available for Student accounts. Staff and Admins can view queues from their respective consoles.'
    }
    if (!activeToken) {
      return 'You do not have an active queue token right now. Click "JOIN QUEUE" on your Student Dashboard or scan a counter QR code to generate one.'
    }

    const waiting = queueTokens.filter((t) => t.status === 'waiting')
    const idx = waiting.findIndex((t) => t.id === activeToken.id)
    const ahead = activeToken.status === 'serving' ? 0 : idx >= 0 ? idx : 0
    const estMins = calculateEstimatedWaitMinutes(
      ahead,
      activeToken.avgServiceTimeMinutes || 2.5
    )

    if (activeToken.status === 'serving') {
      return `Your token ${activeToken.tokenNumber} is currently being SERVED at ${activeToken.counterName} (${activeToken.departmentName}). Please proceed to the counter immediately!`
    }

    return `Token ${activeToken.tokenNumber} (${activeToken.serviceName}) is ${activeToken.status.toUpperCase()}${activeToken.isPriority ? ' [PRIORITY]' : ''}. Assigned counter: ${activeToken.counterName}. Students ahead of you: ${ahead}. Estimated waiting time: ${formatEstimatedWait(estMins)} (estimate only).`
  }

  // 2. Join queue / generate token
  if (
    q.includes('join') ||
    q.includes('generate') ||
    q.includes('new token') ||
    q.includes('book')
  ) {
    return 'To join a queue and generate a token: 1) Sign in to your Student Dashboard, 2) Click "JOIN QUEUE", 3) Select your Department, Verification Service, and Counter, and 4) Confirm. Your unique token (e.g., A001) is generated instantly.'
  }

  // 3. QR code scanning
  if (q.includes('qr') || q.includes('scan')) {
    return 'You can scan a department or counter QR code using your phone camera or the "Scan QR" tab inside your Student Dashboard. It will open the matching queue check-in page automatically.'
  }

  // 4. Track token status / waiting time
  if (q.includes('track') || q.includes('wait') || q.includes('time')) {
    return 'Once you have an active token, your Student Dashboard updates in real time without refreshing. You will see Current Serving Token, Queue Position, Students Ahead, and Estimated Waiting Time (calculated as Students Ahead × Average Service Time).'
  }

  // 5. Cancel token
  if (q.includes('cancel')) {
    return 'You can cancel any waiting token by clicking the "Cancel Token" button on your Active Token card and confirming. Once cancelled, you can join another queue anytime.'
  }

  // 6. Priority tokens
  if (q.includes('priority')) {
    return 'Priority tokens are assigned only by authorized counter staff or administrators for genuine cases (such as medical urgency, accessibility needs, or approved administrative exceptions). All priority actions are audited, and normal first-come-first-served order is preserved within each tier.'
  }

  // 7. Available services
  if (q.includes('service')) {
    if (liveQueues.length > 0) {
      const names = Array.from(
        new Set(liveQueues.map((item) => item.serviceName).filter(Boolean))
      )
      return `Currently configured services today include: ${names.join(', ')}. You can also use SmartQ for Exam Form Verification, Scholarship Verification, Document Submission, Signature Approval, and Administrative Services.`
    }
    return 'SmartQ Campus supports Exam Form Verification, Scholarship Verification, Document Submission, Signature Approval, and Administrative Services (depending on which queues your college admin has opened today).'
  }

  // 8. Required documents (only when configured!)
  if (q.includes('document') || q.includes('bring') || q.includes('papers')) {
    if (campusSettings?.requiredDocuments) {
      return `Configured document requirements: ${campusSettings.requiredDocuments}`
    }
    return 'Document requirements are not configured in the system yet. Please contact your college administration or department office to confirm which documents to bring.'
  }

  // 9. Office timings (only when configured!)
  if (q.includes('timing') || q.includes('hours') || q.includes('open')) {
    if (campusSettings?.officeTimings) {
      return `Configured college office timings: ${campusSettings.officeTimings}`
    }
    return 'College office timings are not configured in the system yet. Please contact your campus administration for official counter hours.'
  }

  // 10. Contact administration
  if (q.includes('contact') || q.includes('admin') || q.includes('help')) {
    if (campusSettings?.contactEmail) {
      return `You can reach the campus administration at ${campusSettings.contactEmail}${campusSettings.contactPhone ? ` or ${campusSettings.contactPhone}` : ''}.`
    }
    return 'For administrative assistance, please visit the campus administration desk or use the Contact section on the home page.'
  }

  return 'I can help with joining a queue, scanning QR codes, tracking your token, cancelling tokens, priority rules, verification services, and checking your live queue status (when signed in). Try one of the suggested questions below!'
}
