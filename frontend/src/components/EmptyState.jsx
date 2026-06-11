import { Icon } from "@iconify/react";

export default function EmptyState({ icon = "lucide:inbox", title, hint, action }) {
  return (
    <div className="card grid place-items-center px-6 py-16 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full" style={{ background: "var(--surface-2)" }}>
        <Icon icon={icon} className="h-6 w-6" style={{ color: "var(--text-2)" }} />
      </div>
      <p className="mt-4 text-base font-medium" style={{ color: "var(--text-1)" }}>{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card grid place-items-center px-6 py-16 text-center">
      <Icon icon="lucide:alert-triangle" className="h-7 w-7" style={{ color: "var(--error, #b91c1c)" }} />
      <p className="mt-3 text-sm" style={{ color: "var(--text-1)" }}>{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-secondary mt-4 text-sm">Try again</button>}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="card overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b px-5 py-4" style={{ borderColor: "var(--hairline)" }}>
          <div className="shimmer h-4 flex-1 rounded-[var(--radius)]" />
          <div className="shimmer h-4 w-24 rounded-[var(--radius)]" />
          <div className="shimmer h-4 w-16 rounded-[var(--radius)]" />
        </div>
      ))}
    </div>
  );
}