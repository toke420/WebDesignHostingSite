import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  type ElementType,
} from "react";
import { getPath, formatPrice, type SiteContent } from "./content";

type EditContext = {
  content: SiteContent;
  editing: boolean;
  onEdit: (path: string, value: unknown) => void;
};
export const ContentContext = createContext<EditContext>(null!);
export const useSite = () => useContext(ContentContext);

type Props = {
  path: string;
  as?: ElementType;
  className?: string;
  /** Allows bold, italic, links and lists (FAQ answers). */
  rich?: boolean;
  /** Edits a price: empty means "quote only". */
  number?: boolean;
  multiline?: boolean;
  label?: string;
  /** Plain text whose web addresses become clickable links on the site. */
  links?: boolean;
};

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;

/** Splits plain text into text and <a> elements for each web address. */
function withLinks(text: string) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    // Leave trailing punctuation (end of sentence) outside the link.
    const url = m[0].replace(/[.,;:!?)\]'"]+$/, "");
    const start = m.index!;
    parts.push(text.slice(last, start));
    const href = /^www\./i.test(url) ? `https://${url}` : url;
    parts.push(
      createElement(
        "a",
        { key: start, href, target: "_blank", rel: "noopener noreferrer" },
        url,
      ),
    );
    last = start + url.length;
  }
  parts.push(text.slice(last));
  return parts;
}

/**
 * Renders a piece of site text. In the admin visual editor the same element
 * becomes directly editable, so people change the real page in place.
 */
export function T({
  path,
  as = "span",
  className,
  rich,
  number,
  multiline,
  label,
  links,
}: Props) {
  const { content, editing, onEdit } = useSite();
  const raw = getPath(content, path);
  const text =
    number && typeof raw === "number" ? formatPrice(raw) : String(raw ?? "");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || document.activeElement === el) return;
    if (rich) {
      if (el.innerHTML !== text) el.innerHTML = text;
    } else if (el.textContent !== text) el.textContent = text;
  }, [text, rich, editing]);

  if (!editing) {
    if (rich)
      return createElement(as, {
        className,
        dangerouslySetInnerHTML: { __html: text },
      });
    return createElement(
      as,
      { className },
      ...(links ? withLinks(text) : [text]),
    );
  }

  const commit = (el: HTMLElement) => {
    if (rich) return onEdit(path, el.innerHTML);
    const value = el.innerText.replace(/\u00a0/g, " ");
    if (!number)
      return onEdit(path, multiline ? value : value.replace(/\n/g, " "));
    const cleaned = value.replace(/[^0-9.]/g, "");
    const parsed = cleaned === "" ? null : Number(cleaned);
    if (parsed !== null && !Number.isFinite(parsed)) el.textContent = text;
    else onEdit(path, parsed);
  };

  return createElement(as, {
    ref,
    className: `${className || ""} is-editable${number ? " is-number" : ""}`,
    contentEditable: rich ? true : "plaintext-only",
    suppressContentEditableWarning: true,
    spellCheck: true,
    role: "textbox",
    "aria-label": label || `Edit ${path}`,
    "aria-multiline": rich || multiline ? true : undefined,
    "data-edit-path": path,
    "data-placeholder": number ? "Quote" : "Click to type…",
    onInput: (e: React.FormEvent<HTMLElement>) => {
      if (!number) commit(e.currentTarget);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => commit(e.currentTarget),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "Enter" && !rich && !multiline) {
        e.preventDefault();
        e.currentTarget.blur();
      }
      if (e.key === " ") e.stopPropagation();
    },
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    },
  });
}
