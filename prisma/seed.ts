import { PrismaClient, Role } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Seed admin user
  const userCount = await prisma.appUser.count()
  if (userCount === 0) {
    await prisma.appUser.create({
      data: {
        username: "admin",
        passwordHash: await bcrypt.hash("admin123", 10),
        fullName: "Administrator",
        role: Role.ADMIN,
        enabled: true,
      },
    })
    console.log("Admin user created — username: admin / password: admin123")
  }

  // Seed departments
  const deptCount = await prisma.department.count()
  if (deptCount === 0) {
    await prisma.department.createMany({
      data: [
        { name: "Computer Science", headName: "Dr. A. Joseph", location: "Block A, 2nd Floor" },
        { name: "Electronics & Communication", headName: "Dr. M. Varghese", location: "Block B, 1st Floor" },
        { name: "Biotechnology", headName: "Dr. S. Philip", location: "Block C, Ground Floor" },
        { name: "English", headName: "Prof. R. Thomas", location: "Block D, 1st Floor" },
        { name: "Mathematics", headName: "Prof. L. George", location: "Block A, 1st Floor" },
        { name: "Physics", headName: "Dr. K. Mathew", location: "Block B, 2nd Floor" },
        { name: "Chemistry", headName: "Dr. P. Antony", location: "Block C, 1st Floor" },
        { name: "Commerce", headName: "Prof. T. Abraham", location: "Block D, Ground Floor" },
        { name: "Physical Education", headName: "Mr. B. Chacko", location: "Sports Complex" },
        { name: "Library & Information", headName: "Mrs. A. Kurian", location: "Central Block" },
      ],
    })
    console.log("Departments seeded")
  }

  // Seed categories
  const catCount = await prisma.category.count()
  if (catCount === 0) {
    await prisma.category.createMany({
      data: [
        { name: "Furniture", description: "Desks, Chairs, Benches, Tables, Almirahs" },
        { name: "Electrical", description: "Fans, Tube Lights, Switches, Wiring, AC Units" },
        { name: "Electronics", description: "Projectors, Smart Boards, TVs, Speakers" },
        { name: "Computing", description: "Computers, Laptops, Printers, Scanners, UPS" },
        { name: "Lab Equipment", description: "Microscopes, Oscilloscopes, Spectrometers" },
        { name: "Sports & Gym", description: "Treadmills, Gym Equipment, Sports Kits, Mats" },
        { name: "Library", description: "Books, Journals, Racks, Digital Resources" },
        { name: "Sanitation", description: "Dustbins, Cleaning Equipment, First Aid Kits" },
        { name: "Networking", description: "Routers, Switches, Cables, Access Points" },
        { name: "Stationery", description: "Chalk, Markers, Dusters, Chart Papers" },
      ],
    })
    console.log("Categories seeded")
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
