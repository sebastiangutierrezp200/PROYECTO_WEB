"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading2,
  Undo,
  Redo,
  Link as LinkIcon,
} from "lucide-react";
export default function RichEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: "noopener noreferrer" },
        },
      }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "tiptap-content",
        "aria-label": "Editor de texto enriquecido",
        role: "textbox",
      },
    },
  });
  useEffect(() => {
    if (editor && editor.getHTML() !== value)
      editor.commands.setContent(value, { emitUpdate: false });
  }, [value, editor]);
  if (!editor) return <div className="input">Cargando editor…</div>;
  return (
    <div className="rich-editor">
      <div className="editor-toolbar">
        {[
          {
            label: "Negrita",
            icon: Bold,
            run: () => editor.chain().focus().toggleBold().run(),
          },
          {
            label: "Cursiva",
            icon: Italic,
            run: () => editor.chain().focus().toggleItalic().run(),
          },
          {
            label: "Título",
            icon: Heading2,
            run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          },
          {
            label: "Lista",
            icon: List,
            run: () => editor.chain().focus().toggleBulletList().run(),
          },
          {
            label: "Lista numerada",
            icon: ListOrdered,
            run: () => editor.chain().focus().toggleOrderedList().run(),
          },
          {
            label: "Deshacer",
            icon: Undo,
            run: () => editor.chain().focus().undo().run(),
          },
          {
            label: "Rehacer",
            icon: Redo,
            run: () => editor.chain().focus().redo().run(),
          },
          {
            label: "Enlace",
            icon: LinkIcon,
            run: () => {
              const url = window.prompt(
                "URL del enlace (vacío para quitarlo)",
                editor.getAttributes("link").href || "",
              );
              if (url === null) return;
              if (!url) editor.chain().focus().unsetLink().run();
              else if (
                /^(https?:\/\/|mailto:|\/)/i.test(url) &&
                !url.startsWith("//")
              )
                editor.chain().focus().setLink({ href: url }).run();
            },
          },
        ].map((b) => (
          <button
            type="button"
            className="icon-button"
            key={b.label}
            aria-label={b.label}
            onClick={b.run}
          >
            <b.icon size={16} />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
