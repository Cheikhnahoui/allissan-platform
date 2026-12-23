import sanitizeHtml from "sanitize-html";

const SAFE_IFRAMES = ["www.youtube.com", "www.youtube-nocookie.com", "w.soundcloud.com", "drive.google.com"];

/** تنقية HTML قبل الحفظ: تُحذف النصوص البرمجية والأنماط، وتبقى بنية المقال */
export function cleanHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "h2", "h3", "h4", "strong", "em", "u", "s", "sup", "sub", "a", "ul", "ol", "li", "blockquote",
      "hr", "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "td", "th", "iframe", "code", "pre"],
    allowedAttributes: {
      a: ["href", "target", "rel"], img: ["src", "alt", "width", "height", "loading"], td: ["colspan", "rowspan"], th: ["colspan", "rowspan"],
      ol: ["start"], iframe: ["src", "title", "allowfullscreen", "loading"], "*": ["id"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedIframeHostnames: SAFE_IFRAMES,
    transformTags: {
      b: "strong", i: "em", h1: "h2", h5: "h4", h6: "h4",
      a: (tagName, attribs) => {
        const external = /^https?:/.test(attribs.href ?? "");
        return { tagName, attribs: { href: attribs.href ?? "", ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}) } };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
    },
    exclusiveFilter: (f) => (f.tag === "iframe" && !f.attribs.src) || (f.tag === "img" && !f.attribs.src) || (f.tag === "a" && !f.text.trim() && !f.mediaChildren?.length),
  });
}
