import React from "react"
import { prisma } from "@/lib/db"
import { CONDITION_LABELS, CONDITION_BADGE, formatINR, today } from "@/lib/utils"
import {
  addMaintenance,
  deleteMaintenance,
  uploadDocument,
  deleteDocument,
  deleteStock,
} from "../actions"
import Alert from "@/components/Alert"
import DeleteButton from "@/components/DeleteButton"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { DocumentType } from "@prisma/client"

export const dynamic = "force-dynamic"

export default async function StockDetailPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { success?: string; error?: string }
}) {
  const id = Number(params.id)
  const session = await getServerSession(authOptions)
  const isAdmin = session?.user?.role === "ADMIN"

  const item = await prisma.stockItem.findUnique({
    where: { id },
    include: {
      category: true,
      room: { include: { department: true } },
      maintenanceLogs: { orderBy: { logDate: "desc" } },
      documents: { orderBy: { uploadedAt: "desc" } },
    },
  })
  if (!item) notFound()

  const totalVal = (item.quantity ?? 0) * (item.purchasePrice ?? 0)
  const maintCost = item.maintenanceLogs.reduce((s, l) => s + (l.cost ?? 0), 0)
  const bills = item.documents.filter((d) => d.documentType === DocumentType.BILL)
  const warrantyDocs = item.documents.filter((d) => d.documentType === DocumentType.WARRANTY)

  const addMaintenanceAction = addMaintenance.bind(null, id)
  const uploadDocAction = uploadDocument.bind(null, id)

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-box-seam me-2"></i>
            {item.name}
          </h4>
          <small className="opacity-75 font-monospace">{item.assetCode ?? "-"}</small>
        </div>
        <div className="d-flex gap-2">
          <Link href={`/stock/${id}/edit`} className="btn btn-light btn-sm">
            <i className="bi bi-pencil me-1"></i>Edit
          </Link>
          {isAdmin && (
            <DeleteButton
              action={deleteStock.bind(null, id)}
              message="Delete this item and all its records?"
              className="btn btn-sm btn-outline-danger"
              icon="bi-trash"
            />
          )}
          <Link href="/stock" className="btn btn-light btn-sm">
            <i className="bi bi-arrow-left me-1"></i>Back
          </Link>
        </div>
      </div>

      <Alert success={searchParams.success} error={searchParams.error} />

      <div className="row g-4">
        {/* Item Details */}
        <div className="col-md-5">
          <div className="card h-100">
            <div
              className="card-header text-white fw-semibold"
              style={{ background: "#1a3c6e" }}
            >
              <i className="bi bi-info-circle me-2"></i>Item Details
            </div>
            <div className="card-body">
              <table className="table table-sm mb-0">
                <tbody>
                  {(
                    [
                      ["Asset Code", <span key="ac" className="font-monospace">{item.assetCode ?? "-"}</span>],
                      ["Serial Number", item.serialNumber ?? "-"],
                      ["Category", item.category?.name ?? "-"],
                      ["Room", item.room?.name ?? "-"],
                      ["Department", item.room?.department?.name ?? "-"],
                      ["Quantity", `${item.quantity ?? 0} ${item.unit ?? "units"}`],
                      [
                        "Condition",
                        <span key="cond" className={`badge rounded-pill ${CONDITION_BADGE[item.condition]}`}>
                          {CONDITION_LABELS[item.condition]}
                        </span>,
                      ],
                      ["Purchase Date", item.purchaseDate ?? "-"],
                      ["Purchase Price", formatINR(item.purchasePrice ?? 0)],
                      ["Total Value", <strong key="tv">{formatINR(totalVal)}</strong>],
                      ["Vendor", item.vendor ?? "-"],
                      ["Warranty Expiry", item.warrantyExpiry ?? "-"],
                      ["Remarks", item.remarks ?? "-"],
                    ] as [string, React.ReactNode][]
                  ).map(([label, val]) => (
                    <tr key={label}>
                      <td className="text-muted fw-semibold small" style={{ width: "40%" }}>
                        {label}
                      </td>
                      <td className="small">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          {/* Maintenance Logs */}
          <div className="card mb-4">
            <div
              className="card-header text-white fw-semibold d-flex justify-content-between"
              style={{ background: "#2563a8" }}
            >
              <span>
                <i className="bi bi-tools me-2"></i>Maintenance Log
              </span>
              <span className="small opacity-75">
                Total Cost: {formatINR(maintCost)}
              </span>
            </div>
            <div className="card-body">
              {/* Add maintenance form */}
              <form action={addMaintenanceAction} className="mb-3">
                <div className="row g-2">
                  <div className="col-md-8">
                    <input
                      name="description"
                      className="form-control form-control-sm"
                      placeholder="Description *"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      name="logDate"
                      type="date"
                      className="form-control form-control-sm"
                      defaultValue={today()}
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      name="cost"
                      type="number"
                      step="0.01"
                      className="form-control form-control-sm"
                      placeholder="Cost (₹)"
                      defaultValue="0"
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      name="technicianName"
                      className="form-control form-control-sm"
                      placeholder="Technician"
                    />
                  </div>
                  <div className="col-md-4">
                    <select name="status" className="form-select form-select-sm">
                      <option>Completed</option>
                      <option>In Progress</option>
                      <option>Pending</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-sm btn-success"
                    >
                      <i className="bi bi-plus-circle me-1"></i>Add Record
                    </button>
                  </div>
                </div>
              </form>

              {item.maintenanceLogs.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-sm table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Technician</th>
                        <th>Status</th>
                        <th className="text-end">Cost</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.maintenanceLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="small">{log.logDate ?? "-"}</td>
                          <td className="small">{log.description}</td>
                          <td className="small">{log.technicianName ?? "-"}</td>
                          <td className="small">{log.status}</td>
                          <td className="text-end small">{formatINR(log.cost ?? 0)}</td>
                          <td>
                            <DeleteButton
                              action={deleteMaintenance.bind(null, log.id, id)}
                              message="Delete this maintenance record?"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted small mb-0">No maintenance records yet.</p>
              )}
            </div>
          </div>

          {/* Documents */}
          <div className="card">
            <div
              className="card-header text-white fw-semibold"
              style={{ background: "#0f766e" }}
            >
              <i className="bi bi-file-earmark me-2"></i>Documents
            </div>
            <div className="card-body">
              <form action={uploadDocAction} encType="multipart/form-data" className="mb-3">
                <div className="row g-2">
                  <div className="col-md-4">
                    <select name="documentType" className="form-select form-select-sm">
                      <option value="BILL">Bill / Invoice</option>
                      <option value="WARRANTY">Warranty</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <input
                      name="file"
                      type="file"
                      className="form-control form-control-sm"
                      accept=".pdf,.png,.jpg,.jpeg"
                      required
                    />
                  </div>
                  <div className="col-md-2">
                    <button type="submit" className="btn btn-sm btn-success w-100">
                      <i className="bi bi-upload"></i>
                    </button>
                  </div>
                </div>
              </form>

              {[
                { label: "Bills / Invoices", docs: bills },
                { label: "Warranty Documents", docs: warrantyDocs },
              ].map(({ label, docs }) => (
                <div key={label} className="mb-3">
                  <div className="fw-semibold small text-muted mb-1">{label}</div>
                  {docs.length > 0 ? (
                    docs.map((doc) => (
                      <div
                        key={doc.id}
                        className="d-flex justify-content-between align-items-center border rounded p-2 mb-1 small"
                      >
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary"
                        >
                          <i className="bi bi-file-earmark me-1"></i>
                          {doc.originalFilename}
                        </a>
                        <DeleteButton
                          action={deleteDocument.bind(null, doc.id, id)}
                          message="Delete this document?"
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-muted small mb-0">No documents.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
