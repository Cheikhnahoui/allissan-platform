import type { NextConfig } from "next";

/** الروابط العربية والمختصرة للأقسام في الموقع القديم */
const OLD_PATHS: Record<string, string> = {
  "المجلس": "/council", "رسالتنا": "/council/mission", "التعريف": "/council/about", "النصوص": "/council/texts", "اللجان": "/council/committees", "الهيئات": "/council/bodies",
  "أخبار": "/news", "محاضرات": "/lectures", "ندوات": "/seminars", "مقالات": "/articles", "معالجات": "/treatments", "af-a": "/africa", "a-s": "/science", "w-a": "/global",
  "k-s": "/terminology", "sd": "/letters", "مرئيات": "/videos", "تسجيلات": "/audio", "صور": "/photos", "photos1": "/photos", "المكتبة": "/library", "روابط": "/links",
  "معجم": "/lexicon", "اتصل_بنا": "/contact",
  "taxonomy/term/1": "/news", "taxonomy/term/979": "/lectures", "taxonomy/term/1007": "/seminars", "taxonomy/term/1009": "/articles", "taxonomy/term/1020": "/treatments",
  "taxonomy/term/1010": "/africa", "taxonomy/term/976": "/science", "taxonomy/term/1015": "/global", "taxonomy/term/1006": "/terminology", "taxonomy/term/1014": "/letters",
  "taxonomy/term/1017": "/videos", "taxonomy/term/1018": "/audio", "taxonomy/term/1019": "/photos", "taxonomy/term/1021": "/library", "taxonomy/term/1022": "/lexicon",
};

const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://w.soundcloud.com https://drive.google.com",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  turbopack: { root: import.meta.dirname },
  experimental: { agentUpgrade: false, serverActions: { bodySizeLimit: "2mb" } },
  serverExternalPackages: ["sharp", "postgres"],
  images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }], localPatterns: [{ pathname: "/**" }], minimumCacheTTL: 2678400 },
  async redirects() {
    return Object.entries(OLD_PATHS).map(([from, destination]) => ({ source: "/" + from.split("/").map(encodeURIComponent).join("/"), destination, permanent: true }));
  },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "Content-Security-Policy", value: csp }, { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }, { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ] },
      { source: "/media/legacy/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};
export default config;
