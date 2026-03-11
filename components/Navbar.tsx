"use client"
import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { usePathname } from "next/navigation"

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  if (!session) return null

  function isActive(path: string) {
    if (path === "/") return pathname === "/" ? "nav-link active" : "nav-link"
    return pathname.startsWith(path) ? "nav-link active" : "nav-link"
  }

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark"
      style={{ background: "linear-gradient(90deg,#1a3c6e,#2563a8)" }}
    >
      <div className="container-fluid">
        <Link className="navbar-brand" href="/">
          <i className="bi bi-building-check me-2"></i>MAC Stock Register
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMain"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navMain">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={isActive("/")} href="/">
                <i className="bi bi-speedometer2 me-1"></i>Dashboard
              </Link>
            </li>
            <li className="nav-item">
              <Link className={isActive("/departments")} href="/departments">
                <i className="bi bi-diagram-3 me-1"></i>Departments
              </Link>
            </li>
            <li className="nav-item">
              <Link className={isActive("/rooms")} href="/rooms">
                <i className="bi bi-door-open me-1"></i>Rooms
              </Link>
            </li>
            <li className="nav-item">
              <Link className={isActive("/stock")} href="/stock">
                <i className="bi bi-box-seam me-1"></i>Stock
              </Link>
            </li>
            <li className="nav-item">
              <Link className={isActive("/reports")} href="/reports">
                <i className="bi bi-bar-chart-line me-1"></i>Reports
              </Link>
            </li>
            {session.user.role === "ADMIN" && (
              <li className="nav-item">
                <Link className={isActive("/users")} href="/users">
                  <i className="bi bi-people me-1"></i>Users
                </Link>
              </li>
            )}
            {session.user.role === "ADMIN" && (
              <li className="nav-item">
                <Link className={isActive("/admin")} href="/admin">
                  <i className="bi bi-shield-lock me-1"></i>Admin Panel
                </Link>
              </li>
            )}
          </ul>

          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle text-white"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
              >
                <i className="bi bi-person-circle me-1"></i>
                {session.user.username}
                <span
                  className={`badge ms-2 ${
                    session.user.role === "ADMIN"
                      ? "bg-warning text-dark"
                      : "bg-light text-dark"
                  }`}
                >
                  {session.user.role}
                </span>
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <Link className="dropdown-item" href="/profile/change-password">
                    <i className="bi bi-shield-lock me-2"></i>Change Password
                  </Link>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <button
                    className="dropdown-item text-danger"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
