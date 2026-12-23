import { describe, expect, it } from "vitest";
import { countItems, excerptOf, normalizeArabic, slugify, youtubeId } from "../src/lib/arabic";
import { hashPassword, verifyPassword } from "../src/lib/password";
import { cleanHtml } from "../src/lib/sanitize";

describe("البحث العربي", () => {
  it("يطابق صور الكتابة المختلفة", () => {
    expect(normalizeArabic("إفْرِيقِيَّـــا")).toBe(normalizeArabic("افريقيا"));
    expect(normalizeArabic("اللغةُ العربيّة")).toBe("اللغه العربيه");
    expect(normalizeArabic("اللـه")).toBe("الله");
    expect(normalizeArabic("٢٠٢٦")).toBe("2026");
  });
});
describe("النص", () => {
  it("يصوغ العدد والمعدود", () => expect([1, 2, 5, 11, 103, 241].map(countItems)).toEqual(["مادة واحدة", "مادتان", "5 مواد", "11 مادة", "103 مواد", "241 مادة"]));
  it("يولّد رابطاً عربياً", () => expect(slugify("  مؤتمرُ اللغة: (داكار) ")).toBe("مؤتمر-اللغة-داكار"));
  it("لا يقطع الكلمة في الملخص", () => expect(excerptOf("<p>كلمة أولى ثم ثانية</p>", 12)).toBe("كلمة أولى…"));
  it("يستخرج معرّف يوتيوب", () => { expect(youtubeId("https://youtu.be/mS0VHMM9XKk?t=3")).toBe("mS0VHMM9XKk"); expect(youtubeId("https://example.com")).toBeNull(); });
});
describe("تنقية HTML", () => {
  it.each([["<script>x</script><p>س</p>", "script"], ['<img src=x onerror=alert(1)>', "onerror"], ['<a href="javascript:alert(1)">س</a>', "javascript"], ['<iframe src="https://evil.test"></iframe>', "evil"], ['<p style="x" onclick="y">س</p>', "onclick"]])("يحذف الخطر من %s", (html, bad) => expect(cleanHtml(html)).not.toContain(bad));
  it("يبقي بنية المقال والتضمين الموثوق", () => {
    const h = '<h2>ع</h2><p><strong>س</strong></p><iframe src="https://www.youtube.com/embed/mS0VHMM9XKk"></iframe>';
    expect(cleanHtml(h)).toContain("youtube.com/embed"); expect(cleanHtml(h)).toContain("<h2>ع</h2>");
  });
});
it("كلمات المرور", async () => { const h = await hashPassword("سر طويل جداً"); expect(await verifyPassword("سر طويل جداً", h)).toBe(true); expect(await verifyPassword("خطأ", h)).toBe(false); });
