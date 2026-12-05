import type { MetadataRoute } from "next";
import { withBasePath } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MediaSaver",
    short_name: "MediaSaver",
    description: "Save the media you are allowed to keep.",
    start_url: withBasePath("/"),
    display: "standalone",
    background_color: "#0b0f17",
    theme_color: "#4f46e5",
    orientation: "portrait-primary",
    icons: [
      {
        src: withBasePath("/icon.svg"),
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}