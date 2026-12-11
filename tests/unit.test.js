import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateEstimatedWaitMinutes,
  formatEstimatedWait,
  getEffectiveAvgServiceTime,
  sortQueueTokens,
} from '../src/utils/waitingTime.js'
import { getTodayDateKey } from '../src/utils/dateUtils.js'
import {
  validateEmail,
  validatePassword,
  validateStudentRegistration,
} from '../src/utils/validators.js'
import { getFriendlyAuthError } from '../src/utils/authErrors.js'
import { generateAssistantReply } from '../src/services/chatbotService.js'

test('calculateEstimatedWaitMinutes computes studentsAhead * avgTime', () => {
  assert.equal(calculateEstimatedWaitMinutes(10, 2.5), 25)
  assert.equal(calculateEstimatedWaitMinutes(0, 2.5), 0)
  assert.equal(calculateEstimatedWaitMinutes(-3, 2.5), 0)
})

test('formatEstimatedWait formats minutes and hours cleanly', () => {
  assert.equal(formatEstimatedWait(0), 'Your turn is next (~0 mins)')
  assert.equal(formatEstimatedWait(25), '~25 mins')
  assert.equal(formatEstimatedWait(75), '~1h 15m')
})

test('getEffectiveAvgServiceTime falls back to default when < 3 samples', () => {
  assert.equal(getEffectiveAvgServiceTime([], 3.0), 3.0)
  const twoSamples = [
    {
      status: 'completed',
      calledAt: new Date('2026-01-01T10:00:00Z'),
      completedAt: new Date('2026-01-01T10:05:00Z'),
    },
    {
      status: 'completed',
      calledAt: new Date('2026-01-01T10:06:00Z'),
      completedAt: new Date('2026-01-01T10:11:00Z'),
    },
  ]
  assert.equal(getEffectiveAvgServiceTime(twoSamples, 2.5), 2.5)
})

test('getEffectiveAvgServiceTime computes observed average when >= 3 samples', () => {
  const threeSamples = [
    {
      status: 'completed',
      calledAt: new Date('2026-01-01T10:00:00Z'),
      completedAt: new Date('2026-01-01T10:04:00Z'),
    },
    {
      status: 'completed',
      calledAt: new Date('2026-01-01T10:05:00Z'),
      completedAt: new Date('2026-01-01T10:09:00Z'),
    },
    {
      status: 'completed',
      calledAt: new Date('2026-01-01T10:10:00Z'),
      completedAt: new Date('2026-01-01T10:14:00Z'),
    },
  ]
  assert.equal(getEffectiveAvgServiceTime(threeSamples, 2.5), 4)
})

test('getTodayDateKey returns YYYY-MM-DD format', () => {
  const key = getTodayDateKey(new Date(2026, 11, 9))
  assert.equal(key, '2026-12-09')
})

test('validateStudentRegistration catches invalid inputs and passes valid input', () => {
  const bad = validateStudentRegistration({
    fullName: 'A',
    rollNumber: '1',
    email: 'not-an-email',
    department: '',
    phone: '123',
    password: '123',
    confirmPassword: '456',
  })
  assert.ok(bad.fullName)
  assert.ok(bad.rollNumber)
  assert.ok(bad.email)
  assert.ok(bad.department)
  assert.ok(bad.phone)
  assert.ok(bad.password)
  assert.ok(bad.confirmPassword)

  const good = validateStudentRegistration({
    fullName: 'Aarav Sharma',
    rollNumber: '21CSE045',
    email: 'aarav@college.edu',
    department: 'Computer Science & Engineering',
    phone: '9876543210',
    password: 'password123',
    confirmPassword: 'password123',
  })
  assert.deepEqual(good, {})
  assert.equal(validateEmail('test@college.edu'), '')
  assert.equal(validatePassword('123456'), '')
})

test('getFriendlyAuthError maps Firebase codes cleanly', () => {
  assert.match(
    getFriendlyAuthError({ code: 'auth/wrong-password' }),
    /Invalid email or password/
  )
  assert.match(
    getFriendlyAuthError({ code: 'auth/email-already-in-use' }),
    /already exists/
  )
})

test('sortQueueTokens places priority tokens ahead while keeping FCFS order per tier', () => {
  const tokens = [
    { id: '1', tokenNumber: 'A001', sequenceNumber: 1, priorityLevel: 0 },
    { id: '2', tokenNumber: 'A002', sequenceNumber: 2, priorityLevel: 1 },
    { id: '3', tokenNumber: 'A003', sequenceNumber: 3, priorityLevel: 0 },
    { id: '4', tokenNumber: 'A004', sequenceNumber: 4, priorityLevel: 1 },
  ]
  const sorted = sortQueueTokens(tokens)
  assert.deepEqual(
    sorted.map((t) => t.tokenNumber),
    ['A002', 'A004', 'A001', 'A003']
  )
})

test('generateAssistantReply does not invent unconfigured policies and checks student auth', () => {
  const unauthReply = generateAssistantReply({
    input: 'What is my token status?',
    userProfile: null,
  })
  assert.match(unauthReply, /sign in/i)

  const timingsReply = generateAssistantReply({
    input: 'What are office timings?',
    campusSettings: {},
  })
  assert.match(timingsReply, /not configured/i)

  const studentReply = generateAssistantReply({
    input: 'What is my token status?',
    userProfile: { role: 'student', uid: 'u1' },
    activeToken: {
      id: 't1',
      tokenNumber: 'A005',
      serviceName: 'Exam Form Verification',
      counterName: 'Counter 1',
      status: 'waiting',
      avgServiceTimeMinutes: 2.5,
    },
    queueTokens: [
      { id: 't0', status: 'waiting' },
      { id: 't1', status: 'waiting' },
    ],
  })
  assert.match(studentReply, /A005/)
  assert.match(studentReply, /Students ahead of you: 1/)
})
