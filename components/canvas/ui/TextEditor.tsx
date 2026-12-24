import { useEffect, useRef } from "react";
import { canvasCopy } from "@/content/canvas/copy";
import { isLinear, isShape, type CanvasElement, type View } from "../model/elements";
import { FONT_STACKS, resolveColor } from "../model/palette";
import { ALIGN_SHIFT, LINE_HEIGHT, layoutText, placeText } from "../model/text";

interface TextEditorProps {
  /** The element being typed in, with its current text. */
  draft: CanvasElement;
  view: View;
  onChange: (text: string) => void;
  /** Called with the final text when the field loses focus, however that happens. */
  onDone: (text: string) => void;
}

/** A borderless text field laid exactly over the text it edits, so nothing moves when typing ends. */
export function TextEditor({ draft, view, onChange, onDone }: TextEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const field = ref.current!;
    field.focus();
    field.select();
    // Leaving the page does not blur the field, so the last words would be lost.
    const finish = () => field.blur();
    window.addEventListener("pagehide", finish);
    return () => window.removeEventListener("pagehide", finish);
  }, []);

  const { box, align } = placeText(draft);
  const wraps = isShape(draft);
  // Free text gets room for the next character, so the field never scrolls before it has grown.
  const content = draft.text ? box.w : layoutText(canvasCopy.textPlaceholder, draft).width;
  const width = wraps ? box.w : content + draft.fontSize;
  const left = box.x - (width - box.w) * ALIGN_SHIFT[align];

  return (
    <textarea
      ref={ref}
      value={draft.text}
      rows={1}
      wrap={wraps ? "soft" : "off"}
      spellCheck={false}
      placeholder={canvasCopy.textPlaceholder}
      aria-label={canvasCopy.textPlaceholder}
      onChange={(event) => onChange(event.target.value)}
      onBlur={(event) => onDone(event.currentTarget.value)}
      onKeyDown={(event) => {
        const finishes = event.key === "Escape" || (event.key === "Enter" && (event.metaKey || event.ctrlKey));
        if (!finishes || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.currentTarget.blur();
      }}
      className={`absolute left-0 top-0 m-0 origin-top-left resize-none overflow-hidden border-0 p-0 outline-none [overflow-wrap:anywhere] [word-break:keep-all] placeholder:text-subtle ${
        wraps ? "whitespace-pre-wrap" : "whitespace-pre"
      } ${
        // An arrow only makes room for its label once there is one.
        isLinear(draft) && !draft.text ? "bg-surface" : "bg-transparent"
      }`}
      style={{
        // Scaling the finished layout, instead of the font size, keeps line breaks identical at every zoom.
        transform: `translate(${view.x + left * view.k}px, ${view.y + box.y * view.k}px) scale(${view.k})`,
        width,
        height: box.h,
        fontSize: draft.fontSize,
        fontFamily: FONT_STACKS[draft.fontFamily],
        lineHeight: LINE_HEIGHT,
        textAlign: align,
        color: resolveColor(draft.stroke),
        opacity: draft.opacity / 100,
      }}
    />
  );
}
