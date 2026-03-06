"use server"
import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { Role } from "@prisma/client"
import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function createUser(formData: FormData) {
  const username = (formData.get("username") as string)?.trim()
  const password = (formData.get("password") as string)?.trim()
  const fullName = (formData.get("fullName") as string)?.trim()
  const role = (formData.get("role") as Role) || Role.STAFF

  if (!username || !password) redirect("/users/new?error=Username+and+password+required")
  if (password.length < 4) redirect("/users/new?error=Password+must+be+at+least+4+characters")

  const exists = await prisma.appUser.findUnique({ where: { username } })
  if (exists) redirect(`/users/new?error=Username+"${username}"+already+taken`)

  await prisma.appUser.create({
    data: {
      username,
      passwordHash: await bcrypt.hash(password, 10),
      fullName: fullName || null,
      role,
      enabled: true,
    },
  })
  revalidatePath("/users")
  redirect("/users?success=User+created+successfully")
}

export async function updateUser(id: number, formData: FormData) {
  const fullName = (formData.get("fullName") as string)?.trim()
  const role = (formData.get("role") as Role) || Role.STAFF
  const enabled = formData.get("enabled") === "true"
  const newPassword = (formData.get("newPassword") as string)?.trim()

  const update: any = { fullName: fullName || null, role, enabled }
  if (newPassword) {
    if (newPassword.length < 4)
      redirect(`/users/${id}/edit?error=Password+must+be+at+least+4+characters`)
    update.passwordHash = await bcrypt.hash(newPassword, 10)
  }

  await prisma.appUser.update({ where: { id }, data: update })
  revalidatePath("/users")
  redirect("/users?success=User+updated+successfully")
}

export async function deleteUser(id: number, callerUsername: string) {
  const user = await prisma.appUser.findUnique({ where: { id } })
  if (!user) redirect("/users?error=User+not+found")
  if (user.username === callerUsername)
    redirect("/users?error=You+cannot+delete+your+own+account")

  await prisma.appUser.delete({ where: { id } })
  revalidatePath("/users")
  redirect("/users?success=User+deleted")
}

export async function resetPassword(id: number, formData: FormData) {
  const newPassword = (formData.get("newPassword") as string)?.trim()
  const confirmPassword = (formData.get("confirmPassword") as string)?.trim()

  if (!newPassword || newPassword !== confirmPassword)
    redirect(`/users/${id}/reset-password?error=Passwords+do+not+match`)
  if (newPassword.length < 4)
    redirect(`/users/${id}/reset-password?error=Password+must+be+at+least+4+characters`)

  await prisma.appUser.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  })
  revalidatePath("/users")
  redirect("/users?success=Password+reset+successfully")
}

export async function changeOwnPassword(formData: FormData) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/login")

  const currentPassword = (formData.get("currentPassword") as string)?.trim()
  const newPassword = (formData.get("newPassword") as string)?.trim()
  const confirmPassword = (formData.get("confirmPassword") as string)?.trim()

  if (newPassword !== confirmPassword)
    redirect("/profile/change-password?error=Passwords+do+not+match")
  if (!newPassword || newPassword.length < 4)
    redirect("/profile/change-password?error=Password+must+be+at+least+4+characters")

  const username = (session.user as any).username as string
  const user = await prisma.appUser.findUnique({ where: { username } })
  if (!user) redirect("/profile/change-password?error=User+not+found")

  const valid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!valid) redirect("/profile/change-password?error=Current+password+is+incorrect")

  await prisma.appUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  })

  redirect("/login?success=Password+changed.+Please+log+in+again.")
}
