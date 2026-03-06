import { prisma } from "@/lib/db"
import { ROOM_TYPE_LABELS } from "@/lib/utils"
import { createRoom } from "../actions"
import Alert from "@/components/Alert"
import Link from "next/link"

export default async function NewRoomPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const departments = await prisma.department.findMany({ orderBy: { name: "asc" } })

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-plus-circle me-2"></i>Add Room
        </h4>
        <Link href="/rooms" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-body">
          <form action={createRoom}>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Room Name <span className="text-danger">*</span>
              </label>
              <input name="name" className="form-control" required autoFocus />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Room Type</label>
                <select name="roomType" className="form-select">
                  {Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Department</label>
                <select name="departmentId" className="form-select">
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
                <input name="floor" type="number" className="form-control" defaultValue="0" />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Capacity</label>
                <input name="capacity" type="number" className="form-control" defaultValue="0" />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea name="description" className="form-control" rows={2} />
            </div>
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Save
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
