export function buildUpdate(data: Record<string, any>) {
  return Object.fromEntries(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    Object.entries(data).filter(([_, v]) => v !== undefined),
  );
}
