import { prisma } from "@/lib/db"
import Alert from "@/components/Alert"
import DeleteButton from "@/components/DeleteButton"
import Link from "next/link"
import CategoriesTab from "./CategoriesTab"
import { deleteStockFromAdmin } from "./actions"
import { CONDITION_LABELS, CONDITION_BADGE } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { tab?: string; success?: string; error?: string }
}) {
  const activeTab = searchParams.tab ?? "stock"

  const [items, categories, totalDepts, totalRooms] = await Promise.all([
    prisma.stockItem.findMany({
      include: { category: true, room: { include: { department: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      include: { _count: { select: { stockItems: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.department.count(),
    prisma.room.count(),
  ])

  return (
    <>
      {/* Page Header */}
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-shield-lock me-2"></i>Admin Panel
          </h4>
          <small className="opacity-75">Manage stock register contents</small>
        </div>
        <Link href="/stock/new" className="btn btn-light btn-sm fw-semibold">
          <i className="bi bi-plus-circle me-1"></i>Add Stock Item
        </Link>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      {/* Stats Row */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div
            className="stat-card"
            style={{ background: "linear-gradient(135deg,#1a3c6e,#2563a8)" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="fs-2 fw-bold">{items.length}</div>
                <div className="small opacity-75">Stock Items</div>
              </div>
              <i className="bi bi-box-seam fs-1 opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div
            className="stat-card"
            style={{ background: "linear-gradient(135deg,#198754,#20c997)" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="fs-2 fw-bold">{categories.length}</div>
                <div className="small opacity-75">Categories</div>
              </div>
              <i className="bi bi-tags fs-1 opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div
            className="stat-card"
            style={{ background: "linear-gradient(135deg,#0d6efd,#6610f2)" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="fs-2 fw-bold">{totalDepts}</div>
                <div className="small opacity-75">Departments</div>
              </div>
              <i className="bi bi-diagram-3 fs-1 opacity-50"></i>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div
            className="stat-card"
            style={{ background: "linear-gradient(135deg,#fd7e14,#ffc107)" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="fs-2 fw-bold">{totalRooms}</div>
                <div className="small opacity-75">Rooms</div>
              </div>
              <i className="bi bi-door-open fs-1 opacity-50"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Nav */}
      <ul className="nav nav-tabs mb-0" id="adminTabs" role="tablist">
        <li className="nav-item" role="presentation">
          <button
            className={`nav-link ${activeTab === "stock" ? "active" : ""}`}
            id="tab-stock-btn"
            data-bs-toggle="tab"
            data-bs-target="#tab-stock"
            type="button"
            role="tab"
          >
            <i className="bi bi-box-seam me-1"></i>Stock Items
            <span className="badge bg-secondary ms-1">{items.length}</span>
          </button>
        </li>
        <li className="nav-item" role="presentation">
          <button
            className={`nav-link ${activeTab === "categories" ? "active" : ""}`}
            id="tab-categories-btn"
            data-bs-toggle="tab"
            data-bs-target="#tab-categories"
            type="button"
            role="tab"
          >
            <i className="bi bi-tags me-1"></i>Categories
            <span className="badge bg-secondary ms-1">{categories.length}</span>
          </button>
        </li>
        <li className="nav-item" role="presentation">
          <button
            className={`nav-link ${activeTab === "links" ? "active" : ""}`}
            id="tab-links-btn"
            data-bs-toggle="tab"
            data-bs-target="#tab-links"
            type="button"
            role="tab"
          >
            <i className="bi bi-grid me-1"></i>Quick Links
          </button>
        </li>
      </ul>

      <div className="tab-content border border-top-0 rounded-bottom bg-white">
        {/* ── Stock Items Tab ── */}
        <div
          className={`tab-pane fade ${activeTab === "stock" ? "show active" : ""}`}
          id="tab-stock"
          role="tabpanel"
        >
          <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
            <span className="fw-semibold text-muted small">{items.length} item(s)</span>
            <Link href="/stock/new" className="btn btn-primary btn-sm">
              <i className="bi bi-plus-circle me-1"></i>Add New Item
            </Link>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Asset Code</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Room / Dept</th>
                  <th>Qty</th>
                  <th>Condition</th>
                  <th className="text-end pe-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-4">
                      <i className="bi bi-inbox d-block fs-3 mb-2"></i>
                      No stock items found.{" "}
                      <Link href="/stock/new">Add your first item</Link>
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <code>{item.assetCode}</code>
                      </td>
                      <td>
                        <Link
                          href={`/stock/${item.id}`}
                          className="fw-semibold text-decoration-none"
                        >
                          {item.name}
                        </Link>
                      </td>
                      <td className="text-muted">{item.category?.name ?? "-"}</td>
                      <td>
                        {item.room?.name ?? "-"}
                        {item.room?.department && (
                          <>
                            <br />
                            <small className="text-muted">
                              {item.room.department.name}
                            </small>
                          </>
                        )}
                      </td>
                      <td>{item.quantity}</td>
                      <td>
                        <span className={`badge ${CONDITION_BADGE[item.condition]}`}>
                          {CONDITION_LABELS[item.condition]}
                        </span>
                      </td>
                      <td className="text-end pe-3">
                        <Link
                          href={`/stock/${item.id}/edit`}
                          className="btn btn-sm btn-outline-secondary btn-action me-1"
                          title="Edit"
                        >
                          <i className="bi bi-pencil"></i>
                        </Link>
                        <DeleteButton
                          action={deleteStockFromAdmin.bind(null, item.id)}
                          message={`Delete "${item.name}"? This cannot be undone.`}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Categories Tab ── */}
        <div
          className={`tab-pane fade ${activeTab === "categories" ? "show active" : ""}`}
          id="tab-categories"
          role="tabpanel"
        >
          <CategoriesTab categories={categories} />
        </div>

        {/* ── Quick Links Tab ── */}
        <div
          className={`tab-pane fade ${activeTab === "links" ? "show active" : ""}`}
          id="tab-links"
          role="tabpanel"
        >
          <div className="row g-3 p-3">
            <div className="col-6 col-md-3">
              <div className="card text-center p-3 h-100">
                <i className="bi bi-diagram-3 fs-1 text-primary mb-2"></i>
                <h6>Departments</h6>
                <p className="text-muted small mb-3">{totalDepts} total</p>
                <Link href="/departments" className="btn btn-primary btn-sm mt-auto">
                  Manage
                </Link>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card text-center p-3 h-100">
                <i className="bi bi-door-open fs-1 text-warning mb-2"></i>
                <h6>Rooms</h6>
                <p className="text-muted small mb-3">{totalRooms} total</p>
                <Link href="/rooms" className="btn btn-warning btn-sm mt-auto">
                  Manage
                </Link>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card text-center p-3 h-100">
                <i className="bi bi-people fs-1 text-success mb-2"></i>
                <h6>Users</h6>
                <p className="text-muted small mb-3">Accounts &amp; roles</p>
                <Link href="/users" className="btn btn-success btn-sm mt-auto">
                  Manage
                </Link>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card text-center p-3 h-100">
                <i className="bi bi-bar-chart-line fs-1 text-info mb-2"></i>
                <h6>Reports</h6>
                <p className="text-muted small mb-3">Analytics &amp; summaries</p>
                <Link href="/reports" className="btn btn-info btn-sm mt-auto">
                  View
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
