export function StreamMOTD({ isOnline, motd }: { isOnline: boolean; motd: string }) {
  if (!isOnline || !motd) return null;
  return <p className="truncate px-1 text-sm text-muted" title={motd}>{motd}</p>;
}
