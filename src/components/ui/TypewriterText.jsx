import { useEffect, useState } from 'react'

const PHRASES = [
  'Smarter Campus Queues.',
  'Instant Digital Tokens.',
  'Zero Physical Crowds.',
]

export default function TypewriterText() {
  const [phraseIdx, setPhraseIdx] = useState(0)
  const [charCount, setCharCount] = useState(PHRASES[0].length)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const current = PHRASES[phraseIdx]
    let timeout

    if (!deleting && charCount < current.length) {
      timeout = setTimeout(() => setCharCount((c) => c + 1), 55)
    } else if (!deleting && charCount === current.length) {
      timeout = setTimeout(() => setDeleting(true), 2200)
    } else if (deleting && charCount > 0) {
      timeout = setTimeout(() => setCharCount((c) => c - 1), 30)
    } else {
      timeout = setTimeout(() => {
        setDeleting(false)
        setPhraseIdx((i) => (i + 1) % PHRASES.length)
      }, 200)
    }

    return () => clearTimeout(timeout)
  }, [charCount, deleting, phraseIdx])

  const display = PHRASES[phraseIdx].slice(0, charCount)

  return (
    <span className="mt-2 inline-flex items-center w-fit max-w-full whitespace-nowrap px-3.5 py-1 rounded-2xl bg-gradient-to-r from-[#1346D9]/15 via-[#1A82F5]/20 to-[#6BB3FA]/30 dark:from-[#1A82F5]/30 dark:to-[#6BB3FA]/25 border border-[#6BB3FA]/50 text-[#1346D9] dark:text-[#6BB3FA] text-[clamp(1.2rem,2.4vw,2.25rem)] leading-tight min-h-[1.5em]">
      <span>{display}</span>
      <span
        aria-hidden="true"
        className="sq-caret inline-block w-[3px] h-[0.95em] bg-[#1A82F5] dark:bg-[#6BB3FA] ml-1 rounded-full shrink-0"
      />
    </span>
  )
}
