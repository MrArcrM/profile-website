// Only the Next.js server reads the API. Static exports contain the result.
export async function getJSON<T>(origin: string, path: string): Promise<T> {
  const response = await fetch(new URL(path, origin), {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return response.json();
}

// Fall back for the whole page so live and snapshot content never get mixed.
export async function loadData<T>(
  read: (origin: string) => Promise<T>,
  snapshot: () => T,
): Promise<T> {
  const development = process.env.NODE_ENV === "development";
  const origin =
    process.env.HOMEPAGE_API_BASE_URL ??
    (development ? process.env.NEXT_PUBLIC_API_BASE_URL : undefined);
  if (!origin) return snapshot();

  try {
    return await read(origin);
  } catch (error) {
    if (!development) throw error;
    console.warn("API 不可用，开发预览使用本地快照", error);
    return snapshot();
  }
}
