import { changeOwnPassword } from "../../users/actions"
import Alert from "@/components/Alert"
import Link from "next/link"

export default function ChangePasswordPage({
  searchParams,
}: {
  searchParams: { error?: string; success?: string }
}) {
  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-shield-lock me-2"></i>Change Password
        </h4>
        <Link href="/" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      <div className="card" style={{ maxWidth: 400 }}>
        <div className="card-body">
          <form action={changeOwnPassword}>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Current Password <span className="text-danger">*</span>
              </label>
              <input
                name="currentPassword"
                type="password"
                className="form-control"
                required
                autoFocus
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                New Password <span className="text-danger">*</span>
              </label>
              <input
                name="newPassword"
                type="password"
                className="form-control"
                required
                minLength={4}
              />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">
                Confirm New Password <span className="text-danger">*</span>
              </label>
              <input
                name="confirmPassword"
                type="password"
                className="form-control"
                required
                minLength={4}
              />
            </div>
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Change Password
              </button>
              <Link href="/" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
