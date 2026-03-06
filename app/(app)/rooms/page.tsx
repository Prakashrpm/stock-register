import { prisma } from "@/lib/db"
import { ROOM_TYPE_LABELS } from "@/lib/utils"
import Alert from "@/components/Alert"
import Link from "next/link"
import { deleteRoom } from "./actions"
import DeleteButton from "@/components/DeleteButton"
import { RoomType } from "@prisma/client"

export const dynamic = "force-dynamic"

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: { success?: string; error?: string; deptId?: string; type?: string }
}) {
  const where: any = {}
  if (searchParams.deptId) where.departmentId = parseInt(searchParams.deptId)
  if (searchParams.type) where.roomType = searchParams.type as RoomType

  const [rooms, departments] = await Promise.all([
    prisma.room.findMany({
      where,
      orderBy: [{ department: { name: "asc" } }, { name: "asc" }],
      include: {
        department: true,
        _count: { select: { stockItems: true } },
      },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ])

  const filterLabel = searchParams.deptId
    ? `Dept: ${departments.find((d) => d.id === parseInt(searchParams.deptId!))?.name ?? ""}`
    : searchParams.type
    ? `Type: ${ROOM_TYPE_LABELS[searchParams.type] ?? searchParams.type}`
    : "All Rooms"

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-door-open me-2"></i>Rooms
          </h4>
          <small className="opacity-75">{filterLabel}</small>
        </div>
        <Link href="/rooms/new" className="btn btn-light btn-sm fw-semibold">
          <i className="bi bi-plus-circle me-1"></i>Add Room
        </Link>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      {/* Filters */}
      <div className="card mb-3">
        <div className="card-body py-2">
          <div className="row g-2 align-items-end">
            <div className="col-auto">
              <form method="get" action="/rooms" className="d-flex gap-2">
                <select
                  name="deptId"
                  className="form-select form-select-sm"
                  defaultValue={searchParams.deptId ?? ""}
                >
                  <option value="">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <select
                  name="type"
                  className="form-select form-select-sm"
                  defaultValue={searchParams.type ?? ""}
                >
                  <option value="">All Types</option>
                  {Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="btn btn-sm btn-primary"
                  style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
                >
                  <i className="bi bi-funnel"></i>
                </button>
                <Link href="/rooms" className="btn btn-sm btn-outline-secondary">
                  Clear
                </Link>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Room Name</th>
                  <th>Type</th>
                  <th>Department</th>
                  <th className="text-center">Floor</th>
                  <th className="text-center">Capacity</th>
                  <th className="text-center">Items</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-muted small">{i + 1}</td>
                    <td className="fw-semibold">{r.name}</td>
                    <td>
                      <span className="badge bg-secondary rounded-pill">
                        {ROOM_TYPE_LABELS[r.roomType] ?? r.roomType}
                      </span>
                    </td>
                    <td className="small">{r.department?.name ?? "-"}</td>
                    <td className="text-center small">{r.floor}</td>
                    <td className="text-center small">{r.capacity}</td>
                    <td className="text-center">
                      <Link
                        href={`/stock?roomId=${r.id}`}
                        className="badge bg-primary rounded-pill text-decoration-none"
                      >
                        {r._count.stockItems}
                      </Link>
                    </td>
                    <td className="text-center">
                      <Link
                        href={`/rooms/${r.id}/edit`}
                        className="btn btn-sm btn-outline-primary btn-action me-1"
                        title="Edit"
                      >
                        <i className="bi bi-pencil"></i>
                      </Link>
                      <DeleteButton
                        action={deleteRoom.bind(null, r.id)}
                        message={`Delete "${r.name}"?`}
                      />
                    </td>
                  </tr>
                ))}
                {rooms.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      No rooms found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {rooms.length > 0 && (
          <div className="card-footer text-muted small">
            Total: <strong>{rooms.length}</strong> rooms
          </div>
        )}
      </div>
    </>
  )
}
