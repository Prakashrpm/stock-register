"use server"
import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { RoomType } from "@prisma/client"

export async function createRoom(formData: FormData) {
  const name = (formData.get("name") as string)?.trim()
  if (!name) redirect("/rooms/new?error=Name+is+required")

  await prisma.room.create({
    data: {
      name,
      roomType: (formData.get("roomType") as RoomType) || RoomType.CLASSROOM,
      floor: parseInt((formData.get("floor") as string) || "0"),
      capacity: parseInt((formData.get("capacity") as string) || "0"),
      description: (formData.get("description") as string) || null,
      departmentId: formData.get("departmentId")
        ? parseInt(formData.get("departmentId") as string)
        : null,
    },
  })
  revalidatePath("/rooms")
  redirect("/rooms?success=Room+created+successfully")
}

export async function updateRoom(id: number, formData: FormData) {
  const name = (formData.get("name") as string)?.trim()
  if (!name) redirect(`/rooms/${id}/edit?error=Name+is+required`)

  await prisma.room.update({
    where: { id },
    data: {
      name,
      roomType: (formData.get("roomType") as RoomType) || RoomType.CLASSROOM,
      floor: parseInt((formData.get("floor") as string) || "0"),
      capacity: parseInt((formData.get("capacity") as string) || "0"),
      description: (formData.get("description") as string) || null,
      departmentId: formData.get("departmentId")
        ? parseInt(formData.get("departmentId") as string)
        : null,
    },
  })
  revalidatePath("/rooms")
  redirect("/rooms?success=Room+updated+successfully")
}

export async function deleteRoom(id: number) {
  const itemCount = await prisma.stockItem.count({ where: { roomId: id } })
  if (itemCount > 0)
    redirect("/rooms?error=Cannot+delete+room+with+existing+stock+items")

  await prisma.room.delete({ where: { id } })
  revalidatePath("/rooms")
  redirect("/rooms?success=Room+deleted")
}
