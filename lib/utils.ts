export const ROOM_TYPE_LABELS: Record<string, string> = {
  CLASSROOM: "Class Room",
  COMPUTER_LAB: "Computer Lab",
  ELECTRONICS_LAB: "Electronics Lab",
  BIOTECH_LAB: "Biotechnology Lab",
  LANGUAGE_LAB: "Language Lab",
  SEMINAR_HALL: "Seminar Hall",
  GYM: "Gymnasium",
  DIGITAL_LIBRARY: "Digital Library",
  STAFF_ROOM: "Staff Room",
  PRINCIPAL_OFFICE: "Principal Office",
  ADMIN_OFFICE: "Admin Office",
  DEPARTMENT_OFFICE: "Department Office",
  CANTEEN: "Canteen",
  AUDITORIUM: "Auditorium",
  OTHER: "Other",
}

export const CONDITION_LABELS: Record<string, string> = {
  GOOD: "Good",
  FAIR: "Fair",
  POOR: "Poor",
  UNDER_REPAIR: "Under Repair",
  CONDEMNED: "Condemned / Disposed",
}

export const CONDITION_BADGE: Record<string, string> = {
  GOOD: "badge-GOOD",
  FAIR: "badge-FAIR",
  POOR: "badge-POOR",
  UNDER_REPAIR: "badge-UNDER_REPAIR",
  CONDEMNED: "badge-CONDEMNED",
}

export const ROOM_TYPES = Object.keys(ROOM_TYPE_LABELS)
export const CONDITIONS = Object.keys(CONDITION_LABELS)

export function generateAssetCode(categoryName: string, count: number): string {
  const prefix = categoryName.substring(0, Math.min(3, categoryName.length)).toUpperCase()
  return `${prefix}-${String(count).padStart(4, "0")}`
}

export function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function totalValue(quantity: number, price: number): number {
  return (quantity ?? 0) * (price ?? 0)
}

export function today(): string {
  return new Date().toISOString().split("T")[0]
}
