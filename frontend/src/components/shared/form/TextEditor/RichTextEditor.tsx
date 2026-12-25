import { ReactNode, useEffect, useRef } from "react";
import clsx from "clsx";
import Quill from "quill";
import quillCSS from "quill/dist/quill.snow.css?inline";

import { InputErrorMsg } from "@/components/ui";
import {
  injectStyles,
  insertStylesToHead,
  makeStyleTag,
} from "@/utils/dom/injectStylesToHead";
import "./quill-fa.css";

const styles = `@layer vendor {
  ${quillCSS}
}`;

const sheet = makeStyleTag();
injectStyles(sheet, styles);
insertStylesToHead(sheet);

const DEFAULT_MODULES = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    ["clean"],
  ],
};

interface RichTextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
  label?: ReactNode;
  placeholder?: string;
  error?: ReactNode;
  className?: string;
  minHeight?: number;
}

const normalizeQuillHtml = (html: string): string => {
  const trimmed = html.trim();
  if (!trimmed || trimmed === "<p><br></p>" || trimmed === "<p></p>") {
    return "";
  }
  return trimmed;
};

export function RichTextEditor({
  value = "",
  onChange,
  label,
  placeholder = "اینجا بنویسید...",
  error,
  className,
  minHeight = 110,
}: RichTextEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const onChangeRef = useRef(onChange);
  const isInternalChangeRef = useRef(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const editorEl = document.createElement("div");
    container.innerHTML = "";
    container.appendChild(editorEl);

    const quill = new Quill(editorEl, {
      theme: "snow",
      placeholder,
      modules: DEFAULT_MODULES,
    });

    quillRef.current = quill;

    if (value) {
      quill.clipboard.dangerouslyPasteHTML(value);
    }

    const handleTextChange = () => {
      isInternalChangeRef.current = true;
      const html = normalizeQuillHtml(quill.root.innerHTML);
      onChangeRef.current?.(html);
      isInternalChangeRef.current = false;
    };

    quill.on("text-change", handleTextChange);

    return () => {
      quill.off("text-change", handleTextChange);
      quillRef.current = null;
      container.innerHTML = "";
    };
  }, [placeholder]);

  useEffect(() => {
    const quill = quillRef.current;
    if (!quill || isInternalChangeRef.current) return;

    const currentHtml = normalizeQuillHtml(quill.root.innerHTML);
    const nextHtml = normalizeQuillHtml(value || "");

    if (currentHtml !== nextHtml) {
      if (!nextHtml) {
        quill.setText("", "silent");
      } else {
        quill.clipboard.dangerouslyPasteHTML(nextHtml, "silent");
      }
    }
  }, [value]);

  return (
    <div className={clsx("flex flex-col", className)}>
      {label && (
        <label className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-dark-200">
          {label}
        </label>
      )}
      <div
        ref={containerRef}
        style={{ ["--quill-min-height" as string]: `${minHeight}px` }}
        className={clsx(
          "rich-editor-wrapper rounded-lg [&_.ql-toolbar]:rounded-t-lg [&_.ql-toolbar]:border-gray-300 dark:[&_.ql-toolbar]:border-dark-600 dark:[&_.ql-toolbar]:bg-dark-800 [&_.ql-container]:rounded-b-lg [&_.ql-container]:border-gray-300 dark:[&_.ql-container]:border-dark-600 dark:[&_.ql-container]:bg-dark-700 [&_.ql-editor]:min-h-[var(--quill-min-height)] [&_.ql-editor]:text-xs [&_.ql-editor]:text-gray-800 dark:[&_.ql-editor]:text-gray-200 dark:[&_.ql-stroke]:stroke-gray-300 dark:[&_.ql-fill]:fill-gray-300 dark:[&_.ql-picker-label]:text-gray-300",
          Boolean(error) && "[&_.ql-toolbar]:!border-red-500 [&_.ql-container]:!border-red-500",
        )}
      />
      <InputErrorMsg when={Boolean(error)} className="mt-1 text-[11px]">
        {error}
      </InputErrorMsg>
    </div>
  );
}
