import { prisma } from "@/lib/db"
import { resetPassword } from "../../actions"
import Alert from "@/components/Alert"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const user = await prisma.appUser.findUnique({ where: { id: Number(params.id) } })
  if (!user) notFound()

  const action = resetPassword.bind(null, user.id)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-key me-2"></i>Reset Password — {user.username}
        </h4>
        <Link href="/users" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card" style={{ maxWidth: 400 }}>
        <div className="card-body">
          <form action={action}>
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
                autoFocus
              />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">
                Confirm Password <span className="text-danger">*</span>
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
                className="btn btn-warning fw-semibold"
              >
                <i className="bi bi-key me-1"></i>Reset Password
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
