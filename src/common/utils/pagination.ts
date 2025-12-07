export function getOffsetPagination(page = 1, limit = 25) {
  const safeLimit = Math.min(Number(limit) || 25, 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;
  const take = safeLimit;
  return { skip, take, page: safePage, limit: safeLimit };
}
