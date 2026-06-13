type Props = {
  status: string;
};

export function StatusBadge({ status }: Props) {
  const label = status.replace(/_/g, " ");
  return <span className={`ri-status ri-status--${status}`}>{label}</span>;
}
