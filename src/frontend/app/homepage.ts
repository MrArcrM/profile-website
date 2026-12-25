import snapshot from "../../shared/homepage.json";

export type Homepage = typeof snapshot;

export async function loadHomepage(): Promise<Homepage> {
  const development = process.env.NODE_ENV === "development";
  const origin =
    process.env.HOMEPAGE_API_BASE_URL ??
    (development ? process.env.NEXT_PUBLIC_API_BASE_URL : undefined);
  if (!origin) return snapshot;

  try {
    const response = await fetch(new URL("/api/homepage", origin), {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      throw new Error(`Homepage API returned ${response.status}`);
    return await response.json();
  } catch (error) {
    if (!development) throw error;
    console.warn("主页 API 不可用，开发预览使用本地快照", error);
    return snapshot;
  }
}
