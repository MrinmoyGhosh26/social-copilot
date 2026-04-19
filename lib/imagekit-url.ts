export type ImageTransformMode = "original" | "upscale" | "bg-remove" | "smart-crop" | "restore";

export function buildImageKitTransformationUrl(
  url: string,
  transformation: ImageTransformMode,
  prompt?: string
) {
  // Strip existing transformation and version parameters to avoid conflicts
  const [baseUrl, query] = url.split("?");
  const params = new URLSearchParams(query || "");
  params.delete("tr");
  params.delete("v");

  if (transformation === "original") {
    const finalQuery = params.toString();
    return finalQuery ? `${baseUrl}?${finalQuery}` : baseUrl;
  }

  let transformations: string[] = [];

  switch (transformation) {
    case "bg-remove":
      transformations = ["e-removedotbg"];
      break;
    case "smart-crop":
      // AI-powered smart crop focused on the main subject
      transformations = ["fo-auto", "w-1200", "h-1200", "cm-extract"];
      break;
    case "upscale":
      transformations = ["e-upscale"];
      break;
    case "restore":
      transformations = ["e-retouch"];
      break;
  }

  if (transformations.length > 0) {
    params.set("tr", transformations.join(","));
  }

  // Add cache-busting for real-time AI processing feedback
  params.set("v", String(Date.now()));

  return `${baseUrl}?${params.toString()}`;
}
