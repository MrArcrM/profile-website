export type View = "walk" | "focus" | "list";

export function galleryUrl(slug: string, view: View = "walk") {
  const params = new URLSearchParams({ project: slug });
  if (view !== "walk") params.set("view", view);
  return "/projects/?" + params;
}

export function detailUrl(slug: string) {
  return "/projects/" + encodeURIComponent(slug) + "/";
}

export const serial = (n: number) => String(n).padStart(2, "0");
