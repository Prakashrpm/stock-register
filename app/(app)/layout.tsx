import Navbar from "@/components/Navbar"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="container-fluid py-4 px-4">{children}</div>
    </>
  )
}
