import { prisma } from "@/lib/db"
import { ROOM_TYPE_LABELS } from "@/lib/utils"
import { updateRoom } from "../../actions"
import Alert from "@/components/Alert"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function EditRoomPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const [room, departments] = await Promise.all([
    prisma.room.findUnique({ where: { id: Number(params.id) } }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ])
  if (!room) notFound()

  const action = updateRoom.bind(null, room.id)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-pencil me-2"></i>Edit Room
        </h4>
        <Link href="/rooms" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-body">
          <form action={action}>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Room Name <span className="text-danger">*</span>
              </label>
              <input name="name" className="form-control" required defaultValue={room.name} />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Room Type</label>
                <select name="roomType" className="form-select" defaultValue={room.roomType}>
                  {Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Department</label>
                <select
                  name="departmentId"
                  className="form-select"
                  defaultValue={room.departmentId ?? ""}
                >
                  <option value="">-- None --</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Floor</label>
                <input
                  name="floor"
                  type="number"
                  className="form-control"
                  defaultValue={room.floor}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Capacity</label>
                <input
                  name="capacity"
                  type="number"
                  className="form-control"
                  defaultValue={room.capacity}
                />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea
                name="description"
                className="form-control"
                rows={2}
                defaultValue={room.description ?? ""}
              />
            </div>
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Save Changes
              </button>
              <Link href="/rooms" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
