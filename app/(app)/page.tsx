import { prisma } from "@/lib/db"
import { formatINR } from "@/lib/utils"
import Alert from "@/components/Alert"
import Link from "next/link"

export const dynamic = "force-dynamic"

interface SearchParams {
  error?: string
  success?: string
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const [deptCount, roomCount, itemCount, conditionGroups, allItems, departments] =
    await Promise.all([
      prisma.department.count(),
      prisma.room.count(),
      prisma.stockItem.count(),
      prisma.stockItem.groupBy({ by: ["condition"], _count: { id: true } }),
      prisma.stockItem.findMany({ select: { quantity: true, purchasePrice: true } }),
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
    ])

  const totalValue = allItems.reduce(
    (sum, i) => sum + (i.quantity ?? 0) * (i.purchasePrice ?? 0),
    0
  )

  const condMap: Record<string, number> = {}
  conditionGroups.forEach((g) => (condMap[g.condition] = g._count.id))
  const goodCount = condMap["GOOD"] ?? 0
  const repairCount = (condMap["UNDER_REPAIR"] ?? 0) + (condMap["POOR"] ?? 0)
  const condemnCount = condMap["CONDEMNED"] ?? 0

  const deptSummary = departments.map((d) => {
    const items = d.rooms.flatMap((r) => r.stockItems)
    return {
      name: d.name,
      itemCount: items.length,
      totalQty: items.reduce((s, i) => s + (i.quantity ?? 0), 0),
      totalValue: items.reduce((s, i) => s + (i.quantity ?? 0) * (i.purchasePrice ?? 0), 0),
    }
  })

  return (
    <>
      <Alert success={searchParams.success} error={searchParams.error} />

      <div className="page-header d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-speedometer2 me-2"></i>Dashboard
          </h4>
          <small className="opacity-75">Mar Augusthinose College — Asset Overview</small>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: "Departments", value: deptCount, icon: "bi-diagram-3", bg: "#1a3c6e", href: "/departments" },
          { label: "Rooms", value: roomCount, icon: "bi-door-open", bg: "#2563a8", href: "/rooms" },
          { label: "Stock Items", value: itemCount, icon: "bi-box-seam", bg: "#0f766e", href: "/stock" },
          { label: "Total Value", value: formatINR(totalValue), icon: "bi-currency-rupee", bg: "#7c3aed", href: "/reports" },
          { label: "Good Condition", value: goodCount, icon: "bi-check-circle", bg: "#198754", href: "/stock?condition=GOOD" },
          { label: "Needs Attention", value: repairCount, icon: "bi-tools", bg: "#fd7e14", href: "/stock?condition=POOR" },
          { label: "Condemned", value: condemnCount, icon: "bi-x-circle", bg: "#dc3545", href: "/stock?condition=CONDEMNED" },
        ].map((s) => (
          <div key={s.label} className="col-6 col-md-3">
            <Link href={s.href} style={{ textDecoration: "none" }}>
              <div className="stat-card" style={{ background: s.bg }}>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="small opacity-75">{s.label}</div>
                    <div className="fs-4 fw-bold mt-1">{s.value}</div>
                  </div>
                  <i className={`bi ${s.icon} fs-2 opacity-50`}></i>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Department Summary */}
      <div className="card">
        <div
          className="card-header text-white fw-semibold"
          style={{ background: "#1a3c6e" }}
        >
          <i className="bi bi-diagram-3 me-2"></i>Department-wise Stock Summary
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Department</th>
                  <th className="text-center">Items</th>
                  <th className="text-center">Total Qty</th>
                  <th className="text-end">Total Value</th>
                  <th className="text-center">View</th>
                </tr>
              </thead>
              <tbody>
                {deptSummary.map((d) => (
                  <tr key={d.name}>
                    <td className="fw-semibold">{d.name}</td>
                    <td className="text-center">{d.itemCount}</td>
                    <td className="text-center">{d.totalQty}</td>
                    <td className="text-end">{formatINR(d.totalValue)}</td>
                    <td className="text-center">
                      <Link
                        href={`/stock?dept=${encodeURIComponent(d.name)}`}
                        className="btn btn-sm btn-outline-primary btn-action"
                      >
                        <i className="bi bi-eye"></i>
                      </Link>
                    </td>
                  </tr>
                ))}
                {deptSummary.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-4">
                      No departments yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
