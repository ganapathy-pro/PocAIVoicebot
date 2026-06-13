import type { ReactNode } from "react";

type Props = {
  title: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
};

export function KpiCard({ title, value, sub, accent }: Props) {
  return (
    <div className={`ri-kpi${accent ? " ri-kpi--accent" : ""}`}>
      <span className="ri-kpi-label">{title}</span>
      <strong className="ri-kpi-value">{value}</strong>
      {sub && <span className="ri-kpi-sub">{sub}</span>}
    </div>
  );
}

type PanelProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Panel({ title, action, children, className = "" }: PanelProps) {
  return (
    <section className={`ri-panel ${className}`.trim()}>
      <div className="ri-panel-head">
        <h2>{title}</h2>
        {action}
      </div>
      <div className="ri-panel-body">{children}</div>
    </section>
  );
}

type Col<T> = { key: string; label: string; render?: (row: T) => ReactNode };

type TableProps<T> = {
  columns: Col<T>[];
  rows: T[];
  onRowClick?: (row: T) => void;
  empty?: string;
};

export function DataTable<T extends { id: string }>({ columns, rows, onRowClick, empty }: TableProps<T>) {
  if (!rows.length) {
    return <p className="ri-empty">{empty ?? "No records"}</p>;
  }
  return (
    <div className="ri-table-wrap">
      <table className="ri-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={onRowClick ? "clickable" : ""}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((c) => (
                <td key={c.key}>{c.render ? c.render(row) : (row as Record<string, unknown>)[c.key] as ReactNode}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
