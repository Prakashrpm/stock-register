"use server"
import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { del } from "@vercel/blob"

export async function saveCategory(formData: FormData) {
  const id = formData.get("id") ? parseInt(formData.get("id") as string) : null
  const name = (formData.get("name") as string)?.trim()
  if (!name) redirect("/admin?tab=categories&error=Category+name+is+required")

  const description = (formData.get("description") as string)?.trim() || null

  if (id) {
    await prisma.category.update({ where: { id }, data: { name, description } })
  } else {
    await prisma.category.create({ data: { name, description } })
  }

  revalidatePath("/admin")
  revalidatePath("/stock")
  redirect("/admin?tab=categories&success=Category+saved+successfully")
}

export async function deleteCategory(id: number) {
  const count = await prisma.stockItem.count({ where: { categoryId: id } })
  if (count > 0) {
    redirect(
      `/admin?tab=categories&error=Cannot+delete:+${count}+stock+item(s)+use+this+category`
    )
  }
  await prisma.category.delete({ where: { id } })
  revalidatePath("/admin")
  revalidatePath("/stock")
  redirect("/admin?tab=categories&success=Category+deleted")
}

export async function deleteStockFromAdmin(id: number) {
  const docs = await prisma.stockDocument.findMany({ where: { itemId: id } })
  for (const doc of docs) {
    try {
      await del(doc.fileUrl)
    } catch {
      /* ignore – blob may not be configured */
    }
  }
  await prisma.stockItem.delete({ where: { id } })
  revalidatePath("/admin")
  revalidatePath("/stock")
  redirect("/admin?tab=stock&success=Item+deleted+successfully")
}
