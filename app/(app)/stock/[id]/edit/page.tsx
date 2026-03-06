import { prisma } from "@/lib/db"
import { CONDITION_LABELS } from "@/lib/utils"
import { saveStock } from "../../actions"
import Alert from "@/components/Alert"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function EditStockPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const id = Number(params.id)
  const [item, rooms, categories] = await Promise.all([
    prisma.stockItem.findUnique({ where: { id } }),
    prisma.room.findMany({
      orderBy: [{ department: { name: "asc" } }, { name: "asc" }],
      include: { department: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ])
  if (!item) notFound()

  const action = saveStock.bind(null, id)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h4 className="mb-0">
          <i className="bi bi-pencil me-2"></i>Edit Stock Item
        </h4>
        <Link href={`/stock/${id}`} className="btn btn-light btn-sm">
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
                <input name="name" className="form-control" required defaultValue={item.name} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Asset Code</label>
                <input
                  name="assetCode"
                  className="form-control font-monospace"
                  defaultValue={item.assetCode ?? ""}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Serial Number</label>
                <input
                  name="serialNumber"
                  className="form-control"
                  defaultValue={item.serialNumber ?? ""}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Category</label>
                <select name="categoryId" className="form-select" defaultValue={item.categoryId ?? ""}>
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
                <select name="roomId" className="form-select" defaultValue={item.roomId ?? ""}>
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
                <select name="condition" className="form-select" defaultValue={item.condition}>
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
                  defaultValue={item.quantity}
                  min="0"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Unit</label>
                <input name="unit" className="form-control" defaultValue={item.unit} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Purchase Price (₹)</label>
                <input
                  name="purchasePrice"
                  type="number"
                  step="0.01"
                  className="form-control"
                  defaultValue={item.purchasePrice}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Purchase Date</label>
                <input
                  name="purchaseDate"
                  type="date"
                  className="form-control"
                  defaultValue={item.purchaseDate ?? ""}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Vendor</label>
                <input
                  name="vendor"
                  className="form-control"
                  defaultValue={item.vendor ?? ""}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Warranty Expiry</label>
                <input
                  name="warrantyExpiry"
                  type="date"
                  className="form-control"
                  defaultValue={item.warrantyExpiry ?? ""}
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Remarks</label>
                <textarea
                  name="remarks"
                  className="form-control"
                  rows={2}
                  defaultValue={item.remarks ?? ""}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Add Bill / Invoice{" "}
                  <span className="text-muted small">(PDF, PNG, JPG)</span>
                </label>
                <input
                  name="billFile"
                  type="file"
                  className="form-control"
                  accept=".pdf,.png,.jpg,.jpeg"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Add Warranty Doc{" "}
                  <span className="text-muted small">(PDF, PNG, JPG)</span>
                </label>
                <input
                  name="warrantyFile"
                  type="file"
                  className="form-control"
                  accept=".pdf,.png,.jpg,.jpeg"
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-save me-1"></i>Save Changes
              </button>
              <Link href={`/stock/${id}`} className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
