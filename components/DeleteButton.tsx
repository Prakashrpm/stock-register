"use client"
import { useTransition } from "react"

interface Props {
  action: () => Promise<void>
  message?: string
  className?: string
  icon?: string
}

export default function DeleteButton({
  action,
  message = "Are you sure you want to delete this?",
  className = "btn btn-sm btn-outline-danger btn-action",
  icon = "bi-trash",
}: Props) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      type="button"
      className={className}
      disabled={isPending}
      onClick={() => {
        if (!confirm(message)) return
        startTransition(() => action())
      }}
    >
      {isPending ? (
        <span className="spinner-border spinner-border-sm" />
      ) : (
        <i className={`bi ${icon}`}></i>
      )}
    </button>
  )
}
