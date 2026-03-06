import { prisma } from "@/lib/db"
import { CONDITION_LABELS, CONDITION_BADGE, formatINR } from "@/lib/utils"
import Alert from "@/components/Alert"
import Link from "next/link"
import { deleteStock } from "./actions"
import DeleteButton from "@/components/DeleteButton"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ItemCondition } from "@prisma/client"
import StockSearch from "./StockSearch"

export const dynamic = "force-dynamic"

export default async function StockPage({
  searchParams,
}: {
  searchParams: {
    success?: string
    error?: string
    search?: string
    roomId?: string
    deptId?: string
    dept?: string
    catId?: string
    condition?: string
  }
}) {
  const session = await getServerSession(authOptions)
  const isAdmin = session?.user?.role === "ADMIN"

  const where: any = {}
  if (searchParams.search) {
    const q = searchParams.search
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { assetCode: { contains: q, mode: "insensitive" } },
      { serialNumber: { contains: q, mode: "insensitive" } },
      { vendor: { contains: q, mode: "insensitive" } },
    ]
  } else if (searchParams.roomId) {
    where.roomId = parseInt(searchParams.roomId)
  } else if (searchParams.deptId) {
    where.room = { departmentId: parseInt(searchParams.deptId) }
  } else if (searchParams.dept) {
    where.room = { department: { name: { contains: searchParams.dept, mode: "insensitive" } } }
  } else if (searchParams.catId) {
    where.categoryId = parseInt(searchParams.catId)
  } else if (searchParams.condition) {
    where.condition = searchParams.condition as ItemCondition
  }

  const [items, departments, categories] = await Promise.all([
    prisma.stockItem.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        category: true,
        room: { include: { department: true } },
      },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ])

  let filterLabel = "All Items"
  if (searchParams.search) filterLabel = `Search: ${searchParams.search}`
  else if (searchParams.dept) filterLabel = `Dept: ${searchParams.dept}`
  else if (searchParams.condition) filterLabel = `Condition: ${CONDITION_LABELS[searchParams.condition] ?? searchParams.condition}`

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-box-seam me-2"></i>Stock Items
          </h4>
          <small className="opacity-75">{filterLabel}</small>
        </div>
        <Link href="/stock/new" className="btn btn-light btn-sm fw-semibold">
          <i className="bi bi-plus-circle me-1"></i>Add Item
        </Link>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      <StockSearch
        departments={departments}
        categories={categories}
        conditions={Object.entries(CONDITION_LABELS)}
        currentSearch={searchParams.search}
        currentDeptId={searchParams.deptId}
        currentCatId={searchParams.catId}
        currentCondition={searchParams.condition}
      />

      <div className="card">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Asset Code</th>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Room</th>
                  <th>Department</th>
                  <th className="text-center">Qty</th>
                  <th>Condition</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="font-monospace small fw-semibold">
                      {item.assetCode ?? "-"}
                    </td>
                    <td className="fw-semibold">{item.name}</td>
                    <td>
                      <span className="badge bg-secondary rounded-pill">
                        {item.category?.name ?? "-"}
                      </span>
                    </td>
                    <td className="small">{item.room?.name ?? "-"}</td>
                    <td className="small text-muted">
                      {item.room?.department?.name ?? "-"}
                    </td>
                    <td className="text-center fw-semibold">
                      {item.quantity ?? 0} {item.unit ?? "units"}
                    </td>
                    <td>
                      <span className={`badge rounded-pill ${CONDITION_BADGE[item.condition]}`}>
                        {CONDITION_LABELS[item.condition] ?? item.condition}
                      </span>
                    </td>
                    <td className="text-end small">{formatINR(item.purchasePrice ?? 0)}</td>
                    <td className="text-center">
                      <Link
                        href={`/stock/${item.id}`}
                        className="btn btn-sm btn-outline-info btn-action me-1"
                        title="View"
                      >
                        <i className="bi bi-eye"></i>
                      </Link>
                      <Link
                        href={`/stock/${item.id}/edit`}
                        className="btn btn-sm btn-outline-primary btn-action me-1"
                        title="Edit"
                      >
                        <i className="bi bi-pencil"></i>
                      </Link>
                      {isAdmin && (
                        <DeleteButton
                          action={deleteStock.bind(null, item.id)}
                          message={`Delete "${item.name}"?`}
                        />
                      )}
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={9} className="text-center text-muted py-4">
                      No items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {items.length > 0 && (
          <div className="card-footer text-muted small">
            Total: <strong>{items.length}</strong> item records
          </div>
        )}
      </div>
    </>
  )
}
