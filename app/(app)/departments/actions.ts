"use server"
import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function createDepartment(formData: FormData) {
  const name = (formData.get("name") as string)?.trim()
  if (!name) redirect("/departments?error=Name+is+required")

  const exists = await prisma.department.findUnique({ where: { name } })
  if (exists) redirect("/departments?error=Department+name+already+exists")

  await prisma.department.create({
    data: {
      name,
      headName: (formData.get("headName") as string) || null,
      location: (formData.get("location") as string) || null,
      contactEmail: (formData.get("contactEmail") as string) || null,
      contactPhone: (formData.get("contactPhone") as string) || null,
    },
  })
  revalidatePath("/departments")
  redirect("/departments?success=Department+created+successfully")
}

export async function updateDepartment(id: number, formData: FormData) {
  const name = (formData.get("name") as string)?.trim()
  if (!name) redirect(`/departments/${id}/edit?error=Name+is+required`)

  await prisma.department.update({
    where: { id },
    data: {
      name,
      headName: (formData.get("headName") as string) || null,
      location: (formData.get("location") as string) || null,
      contactEmail: (formData.get("contactEmail") as string) || null,
      contactPhone: (formData.get("contactPhone") as string) || null,
    },
  })
  revalidatePath("/departments")
  redirect("/departments?success=Department+updated+successfully")
}

export async function deleteDepartment(id: number) {
  const roomCount = await prisma.room.count({ where: { departmentId: id } })
  if (roomCount > 0)
    redirect("/departments?error=Cannot+delete+department+with+existing+rooms")

  await prisma.department.delete({ where: { id } })
  revalidatePath("/departments")
  redirect("/departments?success=Department+deleted")
}
