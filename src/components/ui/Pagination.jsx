import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems,
}) {
  if (totalPages <= 1) return null

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-200 dark:border-[#1E3A8A]/60 bg-[#F8FAFC] dark:bg-[#051238]/60">
      <span className="text-xs text-[#64748B] dark:text-blue-200/80">
        Page <strong className="text-[#0F172A] dark:text-white">{currentPage}</strong> of{' '}
        <strong className="text-[#0F172A] dark:text-white">{totalPages}</strong>
        {typeof totalItems === 'number' ? ` (${totalItems} total)` : ''}
      </span>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  )
}
