export default function DataTable({
  columns = [],
  data = [],
  emptyMessage = 'No records found.',
  renderRow,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="table w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-[#1E3A8A]/60 bg-[#F8FAFC] dark:bg-[#051238]/70 text-xs uppercase tracking-wider text-[#64748B] dark:text-blue-200/80">
            {columns.map((col) => (
              <th
                key={col.key || col.label}
                className={`py-3.5 px-4 font-semibold ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-[#1E3A8A]/40">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="py-10 px-4 text-center text-sm text-[#64748B] dark:text-blue-200/75"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, idx) => renderRow(item, idx))
          )}
        </tbody>
      </table>
    </div>
  )
}
