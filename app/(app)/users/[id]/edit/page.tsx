import { prisma } from "@/lib/db"
import { updateUser } from "../../actions"
import Alert from "@/components/Alert"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const user = await prisma.appUser.findUnique({ where: { id: Number(params.id) } })
  if (!user) notFound()

  const action = updateUser.bind(null, user.id)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-pencil me-2"></i>Edit User — {user.username}
        </h4>
        <Link href="/users" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card" style={{ maxWidth: 500 }}>
        <div className="card-body">
          <form action={action}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Username</label>
              <input
                className="form-control"
                value={user.username}
                disabled
                readOnly
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Full Name</label>
              <input name="fullName" className="form-control" defaultValue={user.fullName ?? ""} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Role</label>
              <select name="role" className="form-select" defaultValue={user.role}>
                <option value="STAFF">STAFF</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Status</label>
              <select name="enabled" className="form-select" defaultValue={user.enabled ? "true" : "false"}>
                <option value="true">Active</option>
                <option value="false">Disabled</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">New Password</label>
              <input
                name="newPassword"
                type="password"
                className="form-control"
                placeholder="Leave blank to keep current"
                minLength={4}
              />
              <div className="form-text">Leave blank to keep current password</div>
            </div>
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Save Changes
              </button>
              <Link href="/users" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
