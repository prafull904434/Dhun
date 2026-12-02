import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center py-16" role="status" aria-label={label}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-line bg-surface px-6 py-10 text-center">
      <FiAlertCircle className="text-3xl text-red-400" />
      <p className="text-sm text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-ghost">
          <FiRefreshCw /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line px-6 py-12 text-center">
      {Icon && <Icon className="mb-1 text-3xl text-muted" />}
      <p className="font-semibold">{title}</p>
      {children && <div className="text-sm text-muted">{children}</div>}
    </div>
  );
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className="text-xl font-bold tracking-tight md:text-2xl">{children}</h2>
      {action}
    </div>
  );
}
