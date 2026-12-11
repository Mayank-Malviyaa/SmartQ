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
          <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs uppercase tracking-wider text-[#64748B]">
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
        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="py-10 px-4 text-center text-sm text-[#64748B]"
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
