import { prisma } from "@/lib/db"
import Alert from "@/components/Alert"
import Link from "next/link"
import { deleteDepartment } from "./actions"
import DeleteButton from "@/components/DeleteButton"

export const dynamic = "force-dynamic"

export default async function DepartmentsPage({
  searchParams,
}: {
  searchParams: { success?: string; error?: string }
}) {
  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { rooms: true } } },
  })

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-diagram-3 me-2"></i>Departments
          </h4>
          <small className="opacity-75">{departments.length} department(s)</small>
        </div>
        <Link href="/departments/new" className="btn btn-light btn-sm fw-semibold">
          <i className="bi bi-plus-circle me-1"></i>Add Department
        </Link>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      <div className="card">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Head</th>
                  <th>Location</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th className="text-center">Rooms</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((d, i) => (
                  <tr key={d.id}>
                    <td className="text-muted small">{i + 1}</td>
                    <td className="fw-semibold">{d.name}</td>
                    <td>{d.headName ?? "-"}</td>
                    <td className="small">{d.location ?? "-"}</td>
                    <td className="small">{d.contactEmail ?? "-"}</td>
                    <td className="small">{d.contactPhone ?? "-"}</td>
                    <td className="text-center">
                      <Link
                        href={`/rooms?deptId=${d.id}`}
                        className="badge bg-primary rounded-pill text-decoration-none"
                      >
                        {d._count.rooms}
                      </Link>
                    </td>
                    <td className="text-center">
                      <Link
                        href={`/departments/${d.id}/edit`}
                        className="btn btn-sm btn-outline-primary btn-action me-1"
                        title="Edit"
                      >
                        <i className="bi bi-pencil"></i>
                      </Link>
                      <DeleteButton
                        action={deleteDepartment.bind(null, d.id)}
                        message={`Delete "${d.name}"?`}
                      />
                    </td>
                  </tr>
                ))}
                {departments.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      No departments yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {departments.length > 0 && (
          <div className="card-footer text-muted small">
            Total: <strong>{departments.length}</strong> departments
          </div>
        )}
      </div>
    </>
  )
}
