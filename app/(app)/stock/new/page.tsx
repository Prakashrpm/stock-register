import { prisma } from "@/lib/db"
import { CONDITION_LABELS } from "@/lib/utils"
import { saveStock } from "../actions"
import Alert from "@/components/Alert"
import Link from "next/link"

export default async function NewStockPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const [rooms, categories] = await Promise.all([
    prisma.room.findMany({
      orderBy: [{ department: { name: "asc" } }, { name: "asc" }],
      include: { department: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ])

  const action = saveStock.bind(null, null)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-plus-circle me-2"></i>Add Stock Item
        </h4>
        <Link href="/stock" className="btn btn-light btn-sm">
          <i className="bi bi-arrow-left me-1"></i>Back
        </Link>
      </div>

      <Alert error={searchParams.error} />

      <div className="card">
        <div className="card-body">
          <form action={action} encType="multipart/form-data">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Item Name <span className="text-danger">*</span>
                </label>
                <input name="name" className="form-control" required autoFocus />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Asset Code</label>
                <input
                  name="assetCode"
                  className="form-control font-monospace"
                  placeholder="Auto-generated"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Serial Number</label>
                <input name="serialNumber" className="form-control" />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Category</label>
                <select name="categoryId" className="form-select">
                  <option value="">-- Select --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Room</label>
                <select name="roomId" className="form-select">
                  <option value="">-- Select --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} {r.department ? `(${r.department.name})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Condition</label>
                <select name="condition" className="form-select" defaultValue="GOOD">
                  {Object.entries(CONDITION_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label fw-semibold">Quantity</label>
                <input
                  name="quantity"
                  type="number"
                  className="form-control"
                  defaultValue="1"
                  min="0"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Unit</label>
                <input name="unit" className="form-control" defaultValue="units" />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Purchase Price (₹)</label>
                <input
                  name="purchasePrice"
                  type="number"
                  step="0.01"
                  className="form-control"
                  defaultValue="0"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Purchase Date</label>
                <input name="purchaseDate" type="date" className="form-control" />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Vendor</label>
                <input name="vendor" className="form-control" />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Warranty Expiry</label>
                <input name="warrantyExpiry" type="date" className="form-control" />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Remarks</label>
                <textarea name="remarks" className="form-control" rows={2} />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Bill / Invoice{" "}
                  <span className="text-muted small">(PDF, PNG, JPG – max 10MB)</span>
                </label>
                <input name="billFile" type="file" className="form-control" accept=".pdf,.png,.jpg,.jpeg" />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Warranty Document{" "}
                  <span className="text-muted small">(PDF, PNG, JPG – max 10MB)</span>
                </label>
                <input name="warrantyFile" type="file" className="form-control" accept=".pdf,.png,.jpg,.jpeg" />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Save Item
              </button>
              <Link href="/stock" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
