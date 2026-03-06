import { prisma } from "@/lib/db"
import Alert from "@/components/Alert"
import Link from "next/link"
import { deleteUser } from "./actions"
import DeleteButton from "@/components/DeleteButton"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export const dynamic = "force-dynamic"

export default async function UsersPage({
  searchParams,
}: {
  searchParams: { success?: string; error?: string }
}) {
  const [users, session] = await Promise.all([
    prisma.appUser.findMany({ orderBy: { username: "asc" } }),
    getServerSession(authOptions),
  ])

  const callerUsername = (session?.user as any)?.username as string

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-people me-2"></i>User Management
          </h4>
          <small className="opacity-75">{users.length} user(s)</small>
        </div>
        <Link href="/users/new" className="btn btn-light btn-sm fw-semibold">
          <i className="bi bi-plus-circle me-1"></i>Add User
        </Link>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Username</th>
                <th>Full Name</th>
                <th>Role</th>
                <th className="text-center">Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}>
                  <td className="text-muted small">{i + 1}</td>
                  <td className="fw-semibold">
                    {u.username}
                    {u.username === callerUsername && (
                      <span className="badge bg-secondary ms-2">You</span>
                    )}
                  </td>
                  <td>{u.fullName ?? "-"}</td>
                  <td>
                    <span
                      className={`badge ${
                        u.role === "ADMIN" ? "bg-warning text-dark" : "bg-primary"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="text-center">
                    <span className={`badge ${u.enabled ? "bg-success" : "bg-danger"}`}>
                      {u.enabled ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="text-center">
                    <Link
                      href={`/users/${u.id}/edit`}
                      className="btn btn-sm btn-outline-primary btn-action me-1"
                      title="Edit"
                    >
                      <i className="bi bi-pencil"></i>
                    </Link>
                    <Link
                      href={`/users/${u.id}/reset-password`}
                      className="btn btn-sm btn-outline-warning btn-action me-1"
                      title="Reset Password"
                    >
                      <i className="bi bi-key"></i>
                    </Link>
                    {u.username !== callerUsername && (
                      <DeleteButton
                        action={deleteUser.bind(null, u.id, callerUsername)}
                        message={`Delete user "${u.username}"?`}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
