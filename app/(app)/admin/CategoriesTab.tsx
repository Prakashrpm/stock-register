"use client"
import { useState } from "react"
import { saveCategory, deleteCategory } from "./actions"
import DeleteButton from "@/components/DeleteButton"
import type { Category } from "@prisma/client"

type CategoryWithCount = Category & { _count: { stockItems: number } }

export default function CategoriesTab({
  categories,
}: {
  categories: CategoryWithCount[]
}) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  function openAdd() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(cat: Category) {
    setEditing(cat)
    setModalOpen(true)
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
        <span className="fw-semibold text-muted small">
          {categories.length} category(s)
        </span>
        <button className="btn btn-success btn-sm" onClick={openAdd}>
          <i className="bi bi-plus-circle me-1"></i>Add Category
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-hover mb-0">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Description</th>
              <th>Items</th>
              <th className="text-end pe-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  <i className="bi bi-tags d-block fs-3 mb-2"></i>No categories yet.
                </td>
              </tr>
            ) : (
              categories.map((cat, i) => (
                <tr key={cat.id}>
                  <td className="text-muted">{i + 1}</td>
                  <td>
                    <strong>{cat.name}</strong>
                  </td>
                  <td className="text-muted">{cat.description ?? "-"}</td>
                  <td>
                    <span className="badge bg-secondary">{cat._count.stockItems}</span>
                  </td>
                  <td className="text-end pe-3">
                    <button
                      className="btn btn-sm btn-outline-secondary btn-action me-1"
                      onClick={() => openEdit(cat)}
                      title="Edit"
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <DeleteButton
                      action={deleteCategory.bind(null, cat.id)}
                      message={`Delete category "${cat.name}"? This cannot be undone.`}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="modal fade show d-block"
          style={{ background: "rgba(0,0,0,0.5)" }}
          tabIndex={-1}
        >
          <div className="modal-dialog">
            <form action={saveCategory}>
              <div className="modal-content">
                <div
                  className="modal-header"
                  style={{ background: "#198754", color: "#fff" }}
                >
                  <h5 className="modal-title">
                    {editing ? "Edit Category" : "Add Category"}
                  </h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setModalOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  {editing && <input type="hidden" name="id" value={editing.id} />}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      defaultValue={editing?.name ?? ""}
                      required
                      placeholder="e.g. Computers"
                      autoFocus
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label fw-semibold">Description</label>
                    <textarea
                      className="form-control"
                      name="description"
                      rows={3}
                      defaultValue={editing?.description ?? ""}
                      placeholder="Optional description"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success">
                    <i className="bi bi-save me-1"></i>Save Category
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
