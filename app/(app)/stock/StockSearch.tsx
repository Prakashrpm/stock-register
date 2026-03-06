"use client"
import { useRouter } from "next/navigation"

interface Props {
  departments: { id: number; name: string }[]
  categories: { id: number; name: string }[]
  conditions: [string, string][]
  currentSearch?: string
  currentDeptId?: string
  currentCatId?: string
  currentCondition?: string
}

export default function StockSearch({
  departments,
  categories,
  conditions,
  currentSearch,
  currentDeptId,
  currentCatId,
  currentCondition,
}: Props) {
  const router = useRouter()

  return (
    <div className="card mb-3">
      <div className="card-body py-2">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <form
              method="get"
              action="/stock"
              className="d-flex gap-2"
            >
              <input
                type="text"
                name="search"
                className="form-control form-control-sm"
                placeholder="Search name, code, serial, vendor…"
                defaultValue={currentSearch ?? ""}
              />
              <button
                className="btn btn-sm btn-primary"
                style={{ background: "#1a3c6e", borderColor: "#1a3c6e" }}
              >
                <i className="bi bi-search"></i>
              </button>
            </form>
          </div>
          <div className="col-auto">
            <select
              className="form-select form-select-sm"
              defaultValue={currentDeptId ?? ""}
              onChange={(e) =>
                e.target.value
                  ? router.push(`/stock?deptId=${e.target.value}`)
                  : router.push("/stock")
              }
            >
              <option value="">Filter by Dept</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-auto">
            <select
              className="form-select form-select-sm"
              defaultValue={currentCatId ?? ""}
              onChange={(e) =>
                e.target.value
                  ? router.push(`/stock?catId=${e.target.value}`)
                  : router.push("/stock")
              }
            >
              <option value="">Filter by Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-auto">
            <select
              className="form-select form-select-sm"
              defaultValue={currentCondition ?? ""}
              onChange={(e) =>
                e.target.value
                  ? router.push(`/stock?condition=${e.target.value}`)
                  : router.push("/stock")
              }
            >
              <option value="">Filter by Condition</option>
              {conditions.map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="col-auto">
            <a href="/stock" className="btn btn-sm btn-outline-secondary">
              Clear
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
