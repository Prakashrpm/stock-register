import { createUser } from "../actions"
import Alert from "@/components/Alert"
import Link from "next/link"

export default function NewUserPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-person-plus me-2"></i>Add User
        </h4>
        <Link href="/users" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card" style={{ maxWidth: 500 }}>
        <div className="card-body">
          <form action={createUser}>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Username <span className="text-danger">*</span>
              </label>
              <input name="username" className="form-control" required autoFocus />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Password <span className="text-danger">*</span>
              </label>
              <input name="password" type="password" className="form-control" required minLength={4} />
              <div className="form-text">Minimum 4 characters</div>
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Full Name</label>
              <input name="fullName" className="form-control" />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">Role</label>
              <select name="role" className="form-select" defaultValue="STAFF">
                <option value="STAFF">STAFF</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Create User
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
