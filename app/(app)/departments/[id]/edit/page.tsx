import { prisma } from "@/lib/db"
import { updateDepartment } from "../../actions"
import Alert from "@/components/Alert"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function EditDepartmentPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const dept = await prisma.department.findUnique({ where: { id: Number(params.id) } })
  if (!dept) notFound()

  const action = updateDepartment.bind(null, dept.id)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-pencil me-2"></i>Edit Department
        </h4>
        <Link href="/departments" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-body">
          <form action={action}>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Department Name <span className="text-danger">*</span>
              </label>
              <input name="name" className="form-control" required defaultValue={dept.name} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Head of Department</label>
              <input name="headName" className="form-control" defaultValue={dept.headName ?? ""} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Location</label>
              <input name="location" className="form-control" defaultValue={dept.location ?? ""} />
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Contact Email</label>
                <input
                  name="contactEmail"
                  type="email"
                  className="form-control"
                  defaultValue={dept.contactEmail ?? ""}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Contact Phone</label>
                <input
                  name="contactPhone"
                  className="form-control"
                  defaultValue={dept.contactPhone ?? ""}
                />
              </div>
            </div>
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Save Changes
              </button>
              <Link href="/departments" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
