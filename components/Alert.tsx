interface AlertProps {
  success?: string | null
  error?: string | null
}

export default function Alert({ success, error }: AlertProps) {
  if (!success && !error) return null

  return (
    <div className="mb-3">
      {success && (
        <div className="alert alert-success alert-dismissible fade show py-2" role="alert">
          <i className="bi bi-check-circle me-2"></i>
          {decodeURIComponent(success)}
          <button type="button" className="btn-close" data-bs-dismiss="alert" />
        </div>
      )}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show py-2" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {decodeURIComponent(error)}
          <button type="button" className="btn-close" data-bs-dismiss="alert" />
        </div>
      )}
    </div>
  )
}
