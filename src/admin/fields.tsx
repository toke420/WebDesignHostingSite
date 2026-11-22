import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CopyIcon,
  LinkIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  PlusIcon,
  TextBIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  TrashIcon,
  UploadSimpleIcon,
  EraserIcon,
  ImagesIcon,
  ImageIcon,
  LinkBreakIcon,
  MinusIcon,
  QuotesIcon,
  TextTIcon,
  XIcon,
} from "@phosphor-icons/react";
import { api } from "./api";
import { LinkPicker } from "./links";

export function Field({
  label,
  hint,
  children,
  count,
  max,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  count?: number;
  max?: number;
}) {
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {max !== undefined && count !== undefined && (
          <span className={`counter ${count > max ? "over" : ""}`}>
            {count}/{max}
          </span>
        )}
      </span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  hint,
  max,
  multiline,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  max?: number;
  multiline?: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint} count={value.length} max={max}>
      {multiline ? (
        <textarea
          value={value}
          rows={3}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="toggle">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="toggle-track" aria-hidden="true" />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}

export function PriceInput({
  value,
  onChange,
  label = "Price (AUD)",
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  label?: string;
}) {
  const [text, setText] = useState(value === null ? "" : String(value));
  useEffect(() => {
    setText((t) =>
      Number(t) === value && t !== "" ? t : value === null ? "" : String(value),
    );
  }, [value]);
  const quote = value === null;
  return (
    <div className="price-input">
      <Field label={label}>
        <div className="money">
          <span>$</span>
          <input
            inputMode="decimal"
            value={quote ? "" : text}
            disabled={quote}
            placeholder={quote ? "Quote only" : "0"}
            onChange={(e) => {
              const t = e.target.value.replace(/[^0-9.]/g, "");
              setText(t);
              if (t !== "" && Number.isFinite(Number(t))) onChange(Number(t));
            }}
          />
        </div>
      </Field>
      <Toggle
        label="Quote only"
        hint="Shows “Let’s talk” instead of a price"
        checked={quote}
        onChange={(q) => onChange(q ? null : Number(text) || 0)}
      />
    </div>
  );
}

/** Up / down / duplicate / delete controls for an item in a list. */
export function ItemActions({
  index,
  length,
  onMove,
  onRemove,
  onDuplicate,
  name,
}: {
  index: number;
  length: number;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
  onDuplicate?: () => void;
  name: string;
}) {
  return (
    <div className="item-actions">
      <button
        type="button"
        title="Move up"
        aria-label={`Move ${name} up`}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUpIcon />
      </button>
      <button
        type="button"
        title="Move down"
        aria-label={`Move ${name} down`}
        disabled={index === length - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDownIcon />
      </button>
      {onDuplicate && (
        <button
          type="button"
          title="Duplicate"
          aria-label={`Duplicate ${name}`}
          onClick={onDuplicate}
        >
          <CopyIcon />
        </button>
      )}
      <button
        type="button"
        className="danger"
        title="Delete"
        aria-label={`Delete ${name}`}
        onClick={() => {
          if (
            confirm(`Delete “${name}”? You can undo this with the Undo button.`)
          )
            onRemove();
        }}
      >
        <TrashIcon />
      </button>
    </div>
  );
}

export function move<T>(list: T[], from: number, to: number) {
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function StringList({
  label,
  items,
  onChange,
  addLabel,
  max = 20,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  addLabel: string;
  max?: number;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  useEffect(() => {
    if (focusIndex !== null) refs.current[focusIndex]?.focus();
    setFocusIndex(null);
  }, [focusIndex]);
  return (
    <fieldset className="string-list">
      <legend>{label}</legend>
      {items.map((item, i) => (
        <div className="string-row" key={i}>
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={item}
            aria-label={`${label} ${i + 1}`}
            onChange={(e) =>
              onChange(items.map((v, j) => (j === i ? e.target.value : v)))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" && items.length < max) {
                e.preventDefault();
                const copy = [...items];
                copy.splice(i + 1, 0, "");
                onChange(copy);
                setFocusIndex(i + 1);
              }
            }}
          />
          <button
            type="button"
            title="Move up"
            aria-label={`Move ${label} ${i + 1} up`}
            disabled={i === 0}
            onClick={() => onChange(move(items, i, i - 1))}
          >
            <ArrowUpIcon />
          </button>
          <button
            type="button"
            className="danger"
            title="Remove"
            aria-label={`Remove ${label} ${i + 1}`}
            onClick={() => onChange(items.filter((_, j) => j !== i))}
          >
            <TrashIcon />
          </button>
        </div>
      ))}
      {items.length < max && (
        <button
          type="button"
          className="add-row"
          onClick={() => {
            onChange([...items, ""]);
            setFocusIndex(items.length);
          }}
        >
          <PlusIcon /> {addLabel}
        </button>
      )}
    </fieldset>
  );
}

// ---- Rich text helpers ------------------------------------------------------

/** Web addresses typed or pasted as plain text: http(s)://… or www.… */
const URL_IN_TEXT = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;
const URL_AT_END = /(?:^|[\s(])((?:https?:\/\/|www\.)[^\s<>"]+)$/i;

/** Drops trailing punctuation that belongs to the sentence, not the address. */
function trimUrl(raw: string) {
  let url = raw.replace(/[.,;:!?'"’”]+$/, "");
  // Keep a closing bracket only when the address opened one, e.g. wiki links.
  while (
    url.endsWith(")") &&
    (url.match(/\(/g)?.length || 0) < (url.match(/\)/g)?.length || 0)
  )
    url = url.slice(0, -1).replace(/[.,;:!?'"’”]+$/, "");
  return url;
}
const hrefFor = (url: string) => (/^www\./i.test(url) ? `https://${url}` : url);

function makeLink(doc: Document, url: string) {
  const a = doc.createElement("a");
  a.href = hrefFor(url);
  a.textContent = url;
  return a;
}

/** Turns plain-text web addresses inside `root` into links (skips existing links). */
export function linkifyElement(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) =>
      n.parentElement?.closest("a, pre, code")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode())
    nodes.push(n as Text);
  let changed = false;
  for (const node of nodes) {
    const text = node.data;
    URL_IN_TEXT.lastIndex = 0;
    if (!URL_IN_TEXT.test(text)) continue;
    URL_IN_TEXT.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of text.matchAll(URL_IN_TEXT)) {
      const url = trimUrl(m[0]);
      if (!/\.[a-z0-9-]{2,}/i.test(url)) continue; // needs a real domain
      frag.append(text.slice(last, m.index), makeLink(document, url));
      last = m.index! + url.length;
    }
    if (!last) continue;
    frag.append(text.slice(last));
    node.replaceWith(frag);
    changed = true;
  }
  return changed;
}

/** Escapes plain text and links any web addresses in it (for pasting). */
function plainTextToHtml(text: string) {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const linked = (line: string) => {
    let out = "";
    let last = 0;
    for (const m of line.matchAll(URL_IN_TEXT)) {
      const url = trimUrl(m[0]);
      out +=
        esc(line.slice(last, m.index)) +
        `<a href="${esc(hrefFor(url))}">${esc(url)}</a>`;
      last = m.index! + url.length;
    }
    return out + esc(line.slice(last));
  };
  const paragraphs = text.replace(/\r\n?/g, "\n").split(/\n{2,}/);
  return paragraphs.length > 1
    ? paragraphs
        .map((p) => `<p>${p.split("\n").map(linked).join("<br>")}</p>`)
        .join("")
    : paragraphs[0].split("\n").map(linked).join("<br>");
}

const UPLOAD_LIMIT = 8 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/** Shrinks images over the upload limit (very large screenshots) to WebP. */
async function prepareImage(file: File): Promise<Blob> {
  if (file.size <= UPLOAD_LIMIT) return file;
  const bitmap = await createImageBitmap(file);
  let scale = 1;
  for (let attempt = 0; attempt < 6; attempt++) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) =>
      canvas.toBlob(ok, "image/webp", 0.9),
    );
    if (blob && blob.size <= UPLOAD_LIMIT) return blob;
    scale *= 0.8;
  }
  throw new Error(
    `“${file.name}” is too large to upload, even after shrinking it.`,
  );
}

/** "incindra-inbox_view.png" -> "incindra inbox view" (a starting description). */
function altFromName(name: string) {
  const base = name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return /^(image|img|screenshot|screen shot|capture)?[\s\d.:]*$/i.test(base)
    ? ""
    : base.slice(0, 200);
}

const escAttr = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Small word-processor style editor: bold, italic, links and lists. */
export function RichText({
  label,
  value,
  onChange,
  full = false,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
  /** Adds headings, quotes, images and dividers (pages and blog posts). */
  full?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);
  // The link dialog: `anchor` is set when changing a link that's already there.
  const [linking, setLinking] = useState<{
    value: string;
    anchor: HTMLAnchorElement | null;
  } | null>(null);
  const [pickedLink, setPickedLink] = useState<HTMLAnchorElement | null>(null);
  const [uploading, setUploading] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [library, setLibrary] = useState<string[] | null>(null);
  const [picked, setPicked] = useState<HTMLImageElement | null>(null);
  const [, refresh] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    if (document.activeElement !== el && el.innerHTML !== value) {
      el.innerHTML = value;
      setPicked(null);
      setPickedLink(null);
    }
  }, [value]);
  const emit = () => onChange(ref.current!.innerHTML);
  const restore = () => {
    ref.current?.focus();
    const sel = window.getSelection();
    if (saved.current && sel) {
      sel.removeAllRanges();
      sel.addRange(saved.current);
    } else if (sel && ref.current) {
      // Nothing selected yet: add at the end.
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  };
  const exec = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };
  const openLink = () => {
    remember();
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    const el = node
      ? node.nodeType === 1
        ? (node as Element)
        : node.parentElement
      : null;
    const anchor = el && ref.current?.contains(el) ? el.closest("a") : null;
    if (anchor)
      return setLinking({ value: anchor.getAttribute("href") || "", anchor });
    // Selected text that is a web address: start with that address.
    const text = sel?.toString().trim() || "";
    setLinking({
      value: /^(?:https?:\/\/|www\.)\S+$/i.test(text) ? hrefFor(text) : "",
      anchor: null,
    });
  };
  const remember = () => {
    const sel = window.getSelection();
    saved.current =
      sel && sel.rangeCount && ref.current?.contains(sel.anchorNode)
        ? sel.getRangeAt(0).cloneRange()
        : null;
  };

  /** Links a web address typed just before the cursor (on space or Enter). */
  const linkTypedUrl = () => {
    const sel = window.getSelection();
    if (!sel || !sel.isCollapsed || !sel.rangeCount) return false;
    const node = sel.anchorNode;
    if (
      !node ||
      node.nodeType !== Node.TEXT_NODE ||
      node.parentElement?.closest("a, pre, code")
    )
      return false;
    const text = (node as Text).data.slice(0, sel.anchorOffset);
    const m = text.match(URL_AT_END);
    if (!m) return false;
    const url = trimUrl(m[1]);
    if (!/\.[a-z0-9-]{2,}/i.test(url)) return false;
    const start = text.length - m[1].length;
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, start + url.length);
    range.deleteContents();
    const a = makeLink(document, url);
    range.insertNode(a);
    // Put the cursor after the link so further typing isn't part of it.
    const after = document.createRange();
    after.setStartAfter(a);
    after.collapse(true);
    sel.removeAllRanges();
    sel.addRange(after);
    return true;
  };

  const insertImages = async (files: File[]) => {
    const images = files.filter((f) => IMAGE_TYPES.includes(f.type));
    if (!images.length) {
      if (files.length) setUploadError("Add PNG, JPEG, WebP or GIF images.");
      return;
    }
    setUploadError("");
    const html: string[] = [];
    try {
      for (const [i, file] of images.entries()) {
        setUploading(
          images.length > 1
            ? `Uploading ${i + 1} of ${images.length}…`
            : "Uploading…",
        );
        const { url } = await api.upload(await prepareImage(file));
        html.push(
          `<p><img src="${escAttr(url)}" alt="${escAttr(altFromName(file.name))}"></p>`,
        );
      }
    } catch (err) {
      setUploadError((err as Error).message);
    } finally {
      setUploading("");
      if (html.length) {
        restore();
        document.execCommand("insertHTML", false, html.join(""));
        remember();
        emit();
      }
    }
  };
  const insertExisting = (url: string) => {
    restore();
    document.execCommand(
      "insertHTML",
      false,
      `<p><img src="${escAttr(url)}" alt=""></p>`,
    );
    remember();
    emit();
    setLibrary(null);
  };

  // Selected image: description, caption and remove.
  const figureOf = (img: HTMLImageElement) => {
    const fig = img.closest("figure");
    return fig && ref.current?.contains(fig) ? fig : null;
  };
  const setCaption = (img: HTMLImageElement, caption: string) => {
    let fig = figureOf(img);
    if (caption) {
      if (!fig) {
        fig = document.createElement("figure");
        const holder = img.parentElement;
        // An image alone in its paragraph: the figure replaces the paragraph.
        if (
          holder &&
          holder !== ref.current &&
          holder.tagName === "P" &&
          holder.textContent?.trim() === "" &&
          holder.querySelectorAll("img").length === 1
        )
          holder.replaceWith(fig);
        else img.replaceWith(fig);
        fig.append(img);
      }
      let cap = fig.querySelector("figcaption");
      if (!cap) fig.append((cap = document.createElement("figcaption")));
      cap.textContent = caption;
    } else if (fig) {
      const p = document.createElement("p");
      p.append(img);
      fig.replaceWith(p);
    }
    emit();
    refresh((n) => n + 1);
  };

  const tools: [string, ReactNode, () => void][] = [
    ...(full
      ? ([
          [
            "Large heading",
            <span key="h2" className="tool-text">
              H2
            </span>,
            () => exec("formatBlock", "<h2>"),
          ],
          [
            "Small heading",
            <span key="h3" className="tool-text">
              H3
            </span>,
            () => exec("formatBlock", "<h3>"),
          ],
          [
            "Normal text",
            <TextTIcon key="p" />,
            () => exec("formatBlock", "<p>"),
          ],
        ] as [string, ReactNode, () => void][])
      : []),
    ["Bold", <TextBIcon key="b" />, () => exec("bold")],
    ["Italic", <TextItalicIcon key="i" />, () => exec("italic")],
    ["Underline", <TextUnderlineIcon key="u" />, () => exec("underline")],
    ["Remove link", <LinkBreakIcon key="ul2" />, () => exec("unlink")],
    [
      "Bulleted list",
      <ListBulletsIcon key="ul" />,
      () => exec("insertUnorderedList"),
    ],
    [
      "Numbered list",
      <ListNumbersIcon key="ol" />,
      () => exec("insertOrderedList"),
    ],
    ...(full
      ? ([
          [
            "Quote",
            <QuotesIcon key="q" />,
            () => exec("formatBlock", "<blockquote>"),
          ],
          [
            "Divider",
            <MinusIcon key="hr" />,
            () => exec("insertHorizontalRule"),
          ],
        ] as [string, ReactNode, () => void][])
      : []),
    ["Clear formatting", <EraserIcon key="c" />, () => exec("removeFormat")],
  ];
  const pickedAlive = picked && ref.current?.contains(picked) ? picked : null;
  const pickedLinkAlive =
    pickedLink && ref.current?.contains(pickedLink) ? pickedLink : null;
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="rich">
        <div
          className="rich-toolbar"
          role="toolbar"
          aria-label={`${label} formatting`}
        >
          {tools.map(([name, icon, run]) => (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              onMouseDown={(e) => e.preventDefault()}
              onClick={run}
            >
              {icon}
            </button>
          ))}
          <button
            type="button"
            className="rich-labelled"
            title="Link the selected words (Ctrl+K)"
            onMouseDown={(e) => e.preventDefault()}
            onClick={openLink}
          >
            <LinkIcon />
            <span>Link</span>
          </button>
          {full && (
            <>
              <label
                className="rich-upload rich-labelled"
                title="Add images (you can choose several)"
                onMouseDown={remember}
              >
                <ImageIcon />
                <span>{uploading || "Add images"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  multiple
                  hidden
                  disabled={!!uploading}
                  onChange={(e) => {
                    const files = [...(e.target.files || [])];
                    e.target.value = "";
                    void insertImages(files);
                  }}
                />
              </label>
              <button
                type="button"
                className="rich-labelled"
                title="Insert an image you've already uploaded"
                aria-expanded={!!library}
                onMouseDown={(e) => {
                  e.preventDefault();
                  remember();
                }}
                onClick={async () => {
                  if (library) return setLibrary(null);
                  const { files } = await api
                    .uploads()
                    .catch(() => ({ files: [] as { url: string }[] }));
                  setLibrary(files.map((f) => f.url));
                }}
              >
                <ImagesIcon />
                <span>Image library</span>
              </button>
            </>
          )}
        </div>
        {library && (
          <div className="library rich-library">
            {library.length === 0 && (
              <p className="field-hint">
                No uploaded images yet. Use Add images.
              </p>
            )}
            {library.map((url) => (
              <button
                key={url}
                type="button"
                title="Insert this image"
                onClick={() => insertExisting(url)}
              >
                <img src={url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        <div
          ref={ref}
          className={`rich-body ${full ? "rich-full" : ""}`}
          contentEditable
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          onInput={emit}
          onBlur={() => {
            linkifyElement(ref.current!);
            emit();
          }}
          onKeyUp={remember}
          onMouseUp={remember}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
              e.preventDefault();
              openLink();
            } else if (
              e.key === " " &&
              !e.ctrlKey &&
              !e.metaKey &&
              linkTypedUrl()
            ) {
              e.preventDefault();
              document.execCommand("insertText", false, " ");
              emit();
            } else if (e.key === "Enter" && linkTypedUrl()) emit();
          }}
          onClick={(e) => {
            const t = e.target as HTMLElement;
            setPicked(
              full && t.tagName === "IMG" ? (t as HTMLImageElement) : null,
            );
            const a = t.closest("a");
            setPickedLink(a && ref.current?.contains(a) ? a : null);
          }}
          onPaste={(e) => {
            const files = [...e.clipboardData.files];
            if (full && files.some((f) => IMAGE_TYPES.includes(f.type))) {
              // A pasted screenshot: upload it and put it here.
              e.preventDefault();
              remember();
              void insertImages(files);
              return;
            }
            const html = e.clipboardData.getData("text/html");
            const text = e.clipboardData.getData("text/plain");
            if (!html && text) {
              e.preventDefault();
              document.execCommand("insertHTML", false, plainTextToHtml(text));
              emit();
            }
          }}
          onDragOver={(e) => {
            if (
              full &&
              [...e.dataTransfer.items].some((i) => i.kind === "file")
            )
              e.preventDefault();
          }}
          onDrop={(e) => {
            const files = [...e.dataTransfer.files];
            if (!full || !files.length) return;
            e.preventDefault();
            // Drop where the pointer is.
            const doc = document as Document & {
              caretRangeFromPoint?: (x: number, y: number) => Range | null;
              caretPositionFromPoint?: (
                x: number,
                y: number,
              ) => { offsetNode: Node; offset: number } | null;
            };
            let range: Range | null =
              doc.caretRangeFromPoint?.(e.clientX, e.clientY) ?? null;
            if (!range && doc.caretPositionFromPoint) {
              const pos = doc.caretPositionFromPoint(e.clientX, e.clientY);
              if (pos) {
                range = document.createRange();
                range.setStart(pos.offsetNode, pos.offset);
              }
            }
            saved.current =
              range && ref.current?.contains(range.startContainer)
                ? range
                : null;
            void insertImages(files);
          }}
        />
        {pickedLinkAlive && (
          <div
            className="rich-image-bar rich-link-bar"
            role="group"
            aria-label="Selected link"
          >
            <LinkIcon />
            <a
              className="rich-link-href"
              href={pickedLinkAlive.getAttribute("href") || ""}
              target="_blank"
              rel="noopener noreferrer"
              title="Open this link in a new tab"
            >
              {pickedLinkAlive.getAttribute("href")}
            </a>
            <button
              type="button"
              className="button-secondary"
              onClick={() =>
                setLinking({
                  value: pickedLinkAlive.getAttribute("href") || "",
                  anchor: pickedLinkAlive,
                })
              }
            >
              Change link
            </button>
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                pickedLinkAlive.replaceWith(...pickedLinkAlive.childNodes);
                setPickedLink(null);
                emit();
              }}
            >
              <LinkBreakIcon /> Remove link
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Done with this link"
              onClick={() => setPickedLink(null)}
            >
              <XIcon />
            </button>
          </div>
        )}
        {pickedAlive && (
          <div
            className="rich-image-bar"
            role="group"
            aria-label="Selected image"
          >
            <img src={pickedAlive.getAttribute("src") || ""} alt="" />
            <label>
              <span>Description</span>
              <input
                value={pickedAlive.alt}
                maxLength={200}
                placeholder="What the image shows, for screen readers and Google"
                onChange={(e) => {
                  pickedAlive.alt = e.target.value;
                  emit();
                  refresh((n) => n + 1);
                }}
              />
            </label>
            <label>
              <span>Caption</span>
              <input
                value={
                  figureOf(pickedAlive)?.querySelector("figcaption")
                    ?.textContent || ""
                }
                maxLength={200}
                placeholder="Optional, shown under the image"
                onChange={(e) => setCaption(pickedAlive, e.target.value)}
              />
            </label>
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                const fig = figureOf(pickedAlive);
                const holder = pickedAlive.parentElement;
                if (fig) fig.remove();
                else if (
                  holder &&
                  holder !== ref.current &&
                  holder.tagName === "P" &&
                  !holder.textContent?.trim() &&
                  holder.querySelectorAll("img").length === 1
                )
                  holder.remove();
                else pickedAlive.remove();
                setPicked(null);
                emit();
              }}
            >
              <TrashIcon /> Remove image
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Done with this image"
              onClick={() => setPicked(null)}
            >
              <XIcon />
            </button>
          </div>
        )}
      </div>
      {uploadError && (
        <p className="error" role="alert">
          {uploadError}
        </p>
      )}
      <span className="field-hint">
        To make a link, select the words (or a web address), press Link and
        choose a page on this site or type another website&apos;s address. Click
        a link to change or remove it. Web addresses you type or paste (like
        https://www.example.com or www.example.com) become links automatically.
        {full &&
          " Add images with the toolbar, by pasting a screenshot, or by dragging image files in. Click an image to describe it, caption it or remove it."}
      </span>
      {linking && (
        <LinkPicker
          value={linking.value}
          title={
            linking.anchor ? "Change this link" : "Link the selected words"
          }
          onClose={() => setLinking(null)}
          onPick={(href) => {
            const anchor = linking.anchor;
            setLinking(null);
            if (anchor && ref.current?.contains(anchor)) {
              anchor.setAttribute("href", href);
              setPickedLink(anchor);
              emit();
              return;
            }
            restore();
            const sel = window.getSelection();
            if (sel && sel.isCollapsed) {
              // No text selected: insert the link text itself.
              document.execCommand(
                "insertHTML",
                false,
                `<a href="${href.replace(/"/g, "&quot;")}">${href.replace(/</g, "&lt;")}</a>`,
              );
              emit();
            } else exec("createLink", href);
          }}
        />
      )}
    </div>
  );
}

export function ImagePicker({
  value,
  onChange,
  label = "Image",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [library, setLibrary] = useState<string[] | null>(null);
  const builtIn = [
    "business",
    "store",
    "restaurant",
    "trades",
    "clinic",
    "saas",
    "blog",
    "crm",
  ].map((id) => `/images/project-${id}.webp`);
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="image-picker">
        {value ? (
          <img src={value} alt="" />
        ) : (
          <div className="image-empty">No image</div>
        )}
        <div className="image-buttons">
          <label className="button-secondary">
            <UploadSimpleIcon /> {busy ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy(true);
                setError("");
                try {
                  onChange((await api.upload(file)).url);
                } catch (err) {
                  setError((err as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          <button
            type="button"
            className="button-secondary"
            onClick={async () => {
              if (library) return setLibrary(null);
              const uploaded = await api.uploads().catch(() => ({ files: [] }));
              setLibrary([...uploaded.files.map((f) => f.url), ...builtIn]);
            }}
          >
            <ImagesIcon /> {library ? "Close library" : "Choose existing"}
          </button>
        </div>
      </div>
      <span className="field-hint">
        PNG, JPEG, WebP or GIF up to 8 MB. Landscape (3:2) looks best.
      </span>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {library && (
        <div className="library">
          {library.map((url) => (
            <button
              key={url}
              type="button"
              className={url === value ? "is-selected" : ""}
              onClick={() => {
                onChange(url);
                setLibrary(null);
              }}
            >
              <img src={url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
