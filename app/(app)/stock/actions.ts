"use server"
import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { ItemCondition, DocumentType } from "@prisma/client"
import { generateAssetCode } from "@/lib/utils"
import { put, del } from "@vercel/blob"

export async function saveStock(itemId: number | null, formData: FormData) {
  const name = (formData.get("name") as string)?.trim()
  if (!name) {
    const base = itemId ? `/stock/${itemId}/edit` : "/stock/new"
    redirect(`${base}?error=Item+name+is+required`)
  }

  const categoryId = formData.get("categoryId")
    ? parseInt(formData.get("categoryId") as string)
    : null
  const roomId = formData.get("roomId") ? parseInt(formData.get("roomId") as string) : null
  let assetCode = (formData.get("assetCode") as string)?.trim() || null

  // Auto-generate asset code if missing
  if (!assetCode && !itemId) {
    const cat = categoryId ? await prisma.category.findUnique({ where: { id: categoryId } }) : null
    const count = (await prisma.stockItem.count()) + 1
    assetCode = generateAssetCode(cat?.name ?? "AST", count)
  }

  const data = {
    name,
    categoryId,
    roomId,
    assetCode,
    quantity: parseInt((formData.get("quantity") as string) || "1"),
    unit: (formData.get("unit") as string) || "units",
    condition: (formData.get("condition") as ItemCondition) || ItemCondition.GOOD,
    purchaseDate: (formData.get("purchaseDate") as string) || null,
    purchasePrice: parseFloat((formData.get("purchasePrice") as string) || "0"),
    vendor: (formData.get("vendor") as string) || null,
    warrantyExpiry: (formData.get("warrantyExpiry") as string) || null,
    serialNumber: (formData.get("serialNumber") as string) || null,
    remarks: (formData.get("remarks") as string) || null,
  }

  let saved: { id: number }
  if (itemId) {
    saved = await prisma.stockItem.update({ where: { id: itemId }, data })
  } else {
    saved = await prisma.stockItem.create({ data })
  }

  // Handle file uploads (requires BLOB_READ_WRITE_TOKEN)
  for (const [field, docType] of [
    ["billFile", DocumentType.BILL],
    ["warrantyFile", DocumentType.WARRANTY],
  ] as [string, DocumentType][]) {
    const file = formData.get(field) as File | null
    if (file && file.size > 0) {
      const allowed = ["application/pdf", "image/png", "image/jpeg"]
      if (!allowed.includes(file.type)) continue
      try {
        const blob = await put(`docs/${saved.id}/${Date.now()}-${file.name}`, file, {
          access: "public",
        })
        await prisma.stockDocument.create({
          data: {
            itemId: saved.id,
            documentType: docType,
            originalFilename: file.name,
            fileUrl: blob.url,
            contentType: file.type,
            fileSize: file.size,
          },
        })
      } catch {
        // Blob not configured – skip silently
      }
    }
  }

  revalidatePath("/stock")
  redirect(`/stock/${saved.id}?success=Saved+successfully`)
}

export async function deleteStock(id: number) {
  // Delete blob files
  const docs = await prisma.stockDocument.findMany({ where: { itemId: id } })
  for (const doc of docs) {
    try { await del(doc.fileUrl) } catch { /* ignore */ }
  }
  await prisma.stockItem.delete({ where: { id } })
  revalidatePath("/stock")
  redirect("/stock?success=Item+deleted")
}

export async function addMaintenance(itemId: number, formData: FormData) {
  const description = (formData.get("description") as string)?.trim()
  if (!description) redirect(`/stock/${itemId}?error=Description+is+required`)

  await prisma.maintenanceLog.create({
    data: {
      itemId,
      description,
      logDate: (formData.get("logDate") as string) || new Date().toISOString().split("T")[0],
      cost: parseFloat((formData.get("cost") as string) || "0"),
      status: (formData.get("status") as string) || "Completed",
      technicianName: (formData.get("technicianName") as string) || null,
    },
  })
  revalidatePath(`/stock/${itemId}`)
  redirect(`/stock/${itemId}?success=Maintenance+record+added`)
}

export async function deleteMaintenance(logId: number, itemId: number) {
  await prisma.maintenanceLog.delete({ where: { id: logId } })
  revalidatePath(`/stock/${itemId}`)
  redirect(`/stock/${itemId}?success=Record+deleted`)
}

export async function uploadDocument(itemId: number, formData: FormData) {
  const file = formData.get("file") as File | null
  const docType = (formData.get("documentType") as DocumentType) || DocumentType.BILL

  if (!file || file.size === 0) redirect(`/stock/${itemId}?error=No+file+selected`)

  const allowed = ["application/pdf", "image/png", "image/jpeg"]
  if (!allowed.includes(file.type))
    redirect(`/stock/${itemId}?error=Invalid+file+type.+Only+PDF,+PNG,+JPEG+allowed.`)

  try {
    const blob = await put(`docs/${itemId}/${Date.now()}-${file.name}`, file, {
      access: "public",
    })
    await prisma.stockDocument.create({
      data: {
        itemId,
        documentType: docType,
        originalFilename: file.name,
        fileUrl: blob.url,
        contentType: file.type,
        fileSize: file.size,
      },
    })
  } catch {
    redirect(`/stock/${itemId}?error=Upload+failed.+Vercel+Blob+not+configured.`)
  }

  revalidatePath(`/stock/${itemId}`)
  redirect(`/stock/${itemId}?success=Document+uploaded`)
}

export async function deleteDocument(docId: number, itemId: number) {
  const doc = await prisma.stockDocument.findUnique({ where: { id: docId } })
  if (doc) {
    try { await del(doc.fileUrl) } catch { /* ignore */ }
    await prisma.stockDocument.delete({ where: { id: docId } })
  }
  revalidatePath(`/stock/${itemId}`)
  redirect(`/stock/${itemId}?success=Document+deleted`)
}
