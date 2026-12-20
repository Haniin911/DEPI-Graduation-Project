export function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  const obj = data as { products?: T[]; data?: T[] } | null;
  return obj?.products || obj?.data || [];
}