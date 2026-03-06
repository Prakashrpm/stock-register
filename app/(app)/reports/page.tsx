import { prisma } from "@/lib/db"
import { CONDITION_LABELS, CONDITION_BADGE, formatINR } from "@/lib/utils"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function ReportsPage() {
  const [categories, departments, allItems, maintLogs] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { stockItems: { select: { quantity: true, purchasePrice: true } } },
    }),
    prisma.department.findMany({
      orderBy: { name: "asc" },
      include: {
        rooms: {
          include: {
            stockItems: { select: { quantity: true, purchasePrice: true } },
          },
        },
      },
    }),
    prisma.stockItem.findMany({
      include: { room: { include: { department: true } }, category: true },
      orderBy: { name: "asc" },
    }),
    prisma.maintenanceLog.findMany({
      orderBy: { logDate: "desc" },
      include: { item: { select: { name: true, assetCode: true } } },
    }),
  ])

  const catSummary = categories
    .filter((c) => c.stockItems.length > 0)
    .map((c) => ({
      name: c.name,
      itemCount: c.stockItems.length,
      totalQty: c.stockItems.reduce((s, i) => s + (i.quantity ?? 0), 0),
      totalValue: c.stockItems.reduce(
        (s, i) => s + (i.quantity ?? 0) * (i.purchasePrice ?? 0),
        0
      ),
    }))

  const deptSummary = departments.map((d) => {
    const items = d.rooms.flatMap((r) => r.stockItems)
    return {
      name: d.name,
      itemCount: items.length,
      totalQty: items.reduce((s, i) => s + (i.quantity ?? 0), 0),
      totalValue: items.reduce((s, i) => s + (i.quantity ?? 0) * (i.purchasePrice ?? 0), 0),
    }
  })

  const condSummary = ["GOOD", "FAIR", "POOR", "UNDER_REPAIR", "CONDEMNED"].map((c) => ({
    condition: c,
    label: CONDITION_LABELS[c],
    count: allItems.filter((i) => i.condition === c).length,
  }))

  const poorItems = allItems.filter((i) => i.condition === "POOR")
  const repairItems = allItems.filter((i) => i.condition === "UNDER_REPAIR")
  const condemnItems = allItems.filter((i) => i.condition === "CONDEMNED")
  const totalMaintCost = maintLogs.reduce((s, l) => s + (l.cost ?? 0), 0)

  return (
    <>
      <div className="page-header">
        <h4 className="mb-0">
          <i className="bi bi-bar-chart-line me-2"></i>Reports
        </h4>
        <small className="opacity-75">Asset management reports and summaries</small>
      </div>

      <div className="row g-4">
        {/* Category Summary */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header text-white fw-semibold" style={{ background: "#1a3c6e" }}>
              <i className="bi bi-tag me-2"></i>Category Summary
            </div>
            <div className="card-body p-0">
              <table className="table table-sm table-hover mb-0">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="text-center">Items</th>
                    <th className="text-center">Qty</th>
                    <th className="text-end">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {catSummary.map((c) => (
                    <tr key={c.name}>
                      <td className="fw-semibold">{c.name}</td>
                      <td className="text-center">{c.itemCount}</td>
                      <td className="text-center">{c.totalQty}</td>
                      <td className="text-end">{formatINR(c.totalValue)}</td>
                    </tr>
                  ))}
                  {catSummary.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-3">No data.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Department Summary */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header text-white fw-semibold" style={{ background: "#2563a8" }}>
              <i className="bi bi-diagram-3 me-2"></i>Department Summary
            </div>
            <div className="card-body p-0">
              <table className="table table-sm table-hover mb-0">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th className="text-center">Items</th>
                    <th className="text-center">Qty</th>
                    <th className="text-end">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {deptSummary.map((d) => (
                    <tr key={d.name}>
                      <td className="fw-semibold">{d.name}</td>
                      <td className="text-center">{d.itemCount}</td>
                      <td className="text-center">{d.totalQty}</td>
                      <td className="text-end">{formatINR(d.totalValue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Condition Summary */}
        <div className="col-md-4">
          <div className="card">
            <div className="card-header text-white fw-semibold" style={{ background: "#0f766e" }}>
              <i className="bi bi-clipboard-data me-2"></i>Condition Summary
            </div>
            <div className="card-body p-0">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Condition</th>
                    <th className="text-center">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {condSummary.map((c) => (
                    <tr key={c.condition}>
                      <td>
                        <span className={`badge rounded-pill ${CONDITION_BADGE[c.condition]}`}>
                          {c.label}
                        </span>
                      </td>
                      <td className="text-center fw-semibold">{c.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Items Needing Attention */}
        <div className="col-md-8">
          <div className="card">
            <div className="card-header text-white fw-semibold" style={{ background: "#7c3aed" }}>
              <i className="bi bi-exclamation-triangle me-2"></i>Items Needing Attention
            </div>
            <div className="card-body p-0">
              <table className="table table-sm table-hover mb-0">
                <thead>
                  <tr>
                    <th>Asset Code</th>
                    <th>Name</th>
                    <th>Room / Dept</th>
                    <th>Condition</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {[...repairItems, ...poorItems, ...condemnItems].map((item) => (
                    <tr key={item.id}>
                      <td className="font-monospace small">{item.assetCode ?? "-"}</td>
                      <td className="fw-semibold small">{item.name}</td>
                      <td className="small text-muted">
                        {item.room?.name ?? "-"}
                        {item.room?.department ? ` / ${item.room.department.name}` : ""}
                      </td>
                      <td>
                        <span className={`badge rounded-pill ${CONDITION_BADGE[item.condition]}`}>
                          {CONDITION_LABELS[item.condition]}
                        </span>
                      </td>
                      <td>
                        <Link
                          href={`/stock/${item.id}`}
                          className="btn btn-sm btn-outline-primary btn-action"
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {repairItems.length + poorItems.length + condemnItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-3">
                        All items are in good condition!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Maintenance Log */}
        <div className="col-12">
          <div className="card">
            <div
              className="card-header text-white fw-semibold d-flex justify-content-between"
              style={{ background: "#1a3c6e" }}
            >
              <span>
                <i className="bi bi-tools me-2"></i>Maintenance History
              </span>
              <span className="small opacity-75">
                Total Cost: {formatINR(totalMaintCost)}
              </span>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-sm table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Asset</th>
                      <th>Description</th>
                      <th>Technician</th>
                      <th>Status</th>
                      <th className="text-end">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {maintLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="small">{log.logDate ?? "-"}</td>
                        <td className="small font-monospace">{log.item.assetCode ?? log.item.name}</td>
                        <td className="small">{log.description}</td>
                        <td className="small">{log.technicianName ?? "-"}</td>
                        <td className="small">{log.status}</td>
                        <td className="text-end small">{formatINR(log.cost ?? 0)}</td>
                      </tr>
                    ))}
                    {maintLogs.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center text-muted py-3">
                          No maintenance records yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
