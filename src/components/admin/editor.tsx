"use client";
import Image from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { EditorContent, Node, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Underline, Undo2, Unlink } from "lucide-react";
import { useState } from "react";
import { UploadButton } from "./upload";

/** يحفظ التضمينات القديمة (يوتيوب وساوندكلاود) داخل النص عند التحرير */
const Iframe = Node.create({
  name: "iframe", group: "block", atom: true, addAttributes: () => ({ src: { default: null }, title: { default: null } }),
  parseHTML: () => [{ tag: "iframe[src]" }], renderHTML: ({ HTMLAttributes }) => ["iframe", { ...HTMLAttributes, allowfullscreen: "true" }],
});

function Bar({ editor }: { editor: Editor }) {
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({ b: e.isActive("bold"), i: e.isActive("italic"), u: e.isActive("underline"), h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), q: e.isActive("blockquote"), a: e.isActive("link"), undo: e.can().undo(), redo: e.can().redo() }) });
  const [url, setUrl] = useState<string | null>(null);
  const c = () => editor.chain().focus();
  const B = ({ label, active, disabled, run, icon: I }: { label: string; active?: boolean; disabled?: boolean; run: () => void; icon: typeof Bold }) => (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onClick={run} className="grid size-10 place-items-center rounded-[3px] hover:bg-line disabled:opacity-30 aria-pressed:bg-leaf aria-pressed:text-white"><I aria-hidden size={18} /></button>
  );
  const apply = () => { if (url) c().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|\/)/.test(url) ? url : `https://${url}` }).run(); setUrl(null); };
  return (
    <div className="sticky top-0 z-10 rounded-t-[3px] border-b border-line bg-mist p-1.5">
      <div role="toolbar" aria-label="تنسيق النص" className="flex flex-wrap items-center gap-0.5">
        <B label="عنوان" icon={Heading2} active={on.h2} run={() => c().toggleHeading({ level: 2 }).run()} /><B label="عنوان فرعي" icon={Heading3} active={on.h3} run={() => c().toggleHeading({ level: 3 }).run()} />
        <B label="غليظ" icon={Bold} active={on.b} run={() => c().toggleBold().run()} /><B label="مائل" icon={Italic} active={on.i} run={() => c().toggleItalic().run()} /><B label="تحته خط" icon={Underline} active={on.u} run={() => c().toggleUnderline().run()} />
        <B label="قائمة نقطية" icon={List} active={on.ul} run={() => c().toggleBulletList().run()} /><B label="قائمة مرقمة" icon={ListOrdered} active={on.ol} run={() => c().toggleOrderedList().run()} /><B label="اقتباس" icon={Quote} active={on.q} run={() => c().toggleBlockquote().run()} /><B label="خط فاصل" icon={Minus} run={() => c().setHorizontalRule().run()} />
        <B label="رابط" icon={Link2} active={on.a} run={() => setUrl(editor.getAttributes("link").href ?? "")} /><B label="إزالة الرابط" icon={Unlink} disabled={!on.a} run={() => c().unsetLink().run()} />
        <B label="تراجع" icon={Undo2} disabled={!on.undo} run={() => c().undo().run()} /><B label="إعادة" icon={Redo2} disabled={!on.redo} run={() => c().redo().run()} />
        <span className="ms-auto"><UploadButton accept="image/*" label="صورة" onDone={([src]) => c().setImage({ src }).run()} /></span>
      </div>
      {url !== null && <div className="mt-1.5 flex gap-2"><input autoFocus dir="ltr" aria-label="عنوان الرابط" placeholder="https://" className="field" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } if (e.key === "Escape") setUrl(null); }} /><button type="button" className="btn" onClick={apply}>إدراج</button></div>}
    </div>
  );
}

export function RichText({ name, initial, label }: { name: string; initial: string; label: string }) {
  const [html, setHtml] = useState(initial);
  const editor = useEditor({
    immediatelyRender: false, content: initial,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false } }), Image, Superscript, Subscript, TableKit, Iframe],
    editorProps: { attributes: { class: "prose-ar min-h-80 p-5 outline-none", dir: "rtl", role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor: e }) => setHtml(e.isEmpty ? "" : e.getHTML()),
  });
  return (
    <div>
      <p className="mb-1 font-semibold">{label}</p>
      <input type="hidden" name={name} value={html} />
      <div className="rounded-[3px] border border-[#9fb0a4] bg-white focus-within:border-leaf">{editor ? <><Bar editor={editor} /><EditorContent editor={editor} /></> : <p className="min-h-80 p-5 text-soft">جارٍ تحميل المحرر…</p>}</div>
    </div>
  );
}
