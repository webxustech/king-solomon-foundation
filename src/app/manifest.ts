import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "King Solomon Foundation (KSF)",
    short_name: "KSF",
    description:
      "Official web platform of King Solomon Foundation (KSF), empowering education, widow welfare, youth skills, and healthcare in Iyara and Ijumu LGA, Kogi State, Nigeria.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F7F0",
    theme_color: "#004540",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
