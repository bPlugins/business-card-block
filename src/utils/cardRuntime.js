/**
 * Shared card runtime.
 *
 * PHP is the single source of truth for contact links, vCard text and QR
 * images. On the frontend those arrive pre-computed in a payload script that
 * render.php emits; in the editor there is no PHP, so the same values are
 * fetched from the preview endpoint. Either way the components below consume
 * one shape, so no theme has to know where the data came from.
 */

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { __ } from "@wordpress/i18n";
import apiFetch from "@wordpress/api-fetch";

import { sanitizeSVG } from "../../../bpl-tools/utils/common";

const CardRuntimeContext = createContext(null);

export const CardRuntimeProvider = CardRuntimeContext.Provider;

export const useCardRuntime = () => useContext(CardRuntimeContext) || {};

/**
 * Read and remove the payload script render.php left inside the mount point.
 *
 * Must run before React takes over the container, because the first render
 * replaces the container's children.
 *
 * @param {HTMLElement} el Block wrapper element.
 * @return {Object} Parsed payload, or an empty object.
 */
export const readPayload = (el) => {
  const node = el?.querySelector(":scope > script.bcb-card-payload");

  if (!node) {
    return {};
  }

  let payload = {};
  try {
    payload = JSON.parse(node.textContent || "{}") || {};
  } catch (e) {
    payload = {};
  }

  node.remove();

  return payload;
};

/**
 * Look up the resolved link data for one contact row.
 *
 * Falls back to an inert row so a card still renders if the payload is
 * missing — an aggressive HTML cache, say, or an older cached page.
 *
 * @param {Object} runtime Runtime context value.
 * @param {number} index   Position in the contacts array.
 * @return {{href: string, copyable: boolean, label: string}}
 */
export const contactLink = (runtime, index) => {
  const resolved = runtime?.contacts?.[index];

  if (!resolved || runtime?.links === false) {
    return { href: "", copyable: false, label: "" };
  }

  return {
    href: resolved.href || "",
    copyable: Boolean(resolved.copyable),
    label: resolved.label || "",
  };
};

/**
 * Copy text to the clipboard, falling back for non-secure contexts.
 *
 * @param {string} text Text to copy.
 * @return {Promise<boolean>} Whether the copy succeeded.
 */
const copyText = async (text) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    // Fall through to the legacy path below.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    return done;
  } catch (e) {
    return false;
  }
};

/**
 * The icon half of a contact row, unchanged from the original markup.
 *
 * @param {Object} props        Component props.
 * @param {Object} props.icon   Icon attribute ( svg or class ).
 * @return {JSX.Element|null} Icon element.
 */
const ContactIcon = ({ icon }) => {
  if (icon?.svg) {
    return <span className="icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sanitizeSVG(icon.svg) }} />;
  }

  if (icon?.class) {
    return <i className={`icon ${icon.class}`} aria-hidden="true" />;
  }

  return null;
};

/**
 * One contact row.
 *
 * Renders as an anchor when the type resolves to a link, as a copy button for
 * identifiers that have no deep link (IMO, WeChat), and as plain text
 * otherwise — which is exactly what every card did before links existed.
 *
 * @param {Object} props           Component props.
 * @param {Object} props.contact   Raw contact attribute.
 * @param {number} props.index     Position in the contacts array.
 * @param {string} props.textClass Class for the text element.
 * @param {boolean} props.isEditor Whether this is the editor preview.
 * @param {JSX.Element} props.children Optional replacement for the text node.
 * @return {JSX.Element} Contact row.
 */
export const ContactRow = ({ contact, index, textClass = "text", isEditor, icon, children }) => {
  const runtime = useCardRuntime();
  // Components shared between Edit and view get the mode from context rather
  // than threading a prop through every theme.
  const editing = isEditor === undefined ? Boolean(runtime?.isEditor) : isEditor;
  const { href, copyable, label } = contactLink(runtime, index);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const text = contact?.text || "";
  const body = children || <span className={textClass}>{text}</span>;
  // Themes that decorate the icon (chips, tiles) pass their own markup so the
  // row keeps its design instead of being flattened to the default glyph.
  const glyph = icon === undefined ? <ContactIcon icon={contact?.icon} /> : icon;

  // The editor gets the same box as the frontend, just inert. Rendering a bare
  // fragment here instead would give the two sides different DOM — and so
  // different spacing — for the same card, which is what made the editor
  // preview drift from the published result.
  if (editing) {
    if (href || copyable) {
      return (
        <span className={`bcb-contact-link${copyable ? " bcb-contact-copy" : ""}`}>
          {glyph}
          {body}
          {copyable ? <span className="bcb-copy-state" /> : null}
        </span>
      );
    }

    return (
      <>
        {glyph}
        {body}
      </>
    );
  }

  if (href) {
    const external = /^https?:/i.test(href);

    return (
      <a
        className="bcb-contact-link"
        href={href}
        aria-label={label || undefined}
        {...(external ? { rel: "noopener noreferrer" } : {})}
      >
        {glyph}
        {body}
      </a>
    );
  }

  if (copyable && text) {
    const onCopy = async () => {
      const done = await copyText(text);
      setCopied(done);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    };

    return (
      <button
        type="button"
        className="bcb-contact-link bcb-contact-copy"
        onClick={onCopy}
        aria-label={
          label
            ? /* translators: %s: contact method and value, e.g. "WeChat: jane-wx". */
              __("Copy", "business-card-block") + " " + label
            : undefined
        }
      >
        {glyph}
        {body}
        <span className="bcb-copy-state" aria-live="polite">
          {copied ? __("Copied", "business-card-block") : ""}
        </span>
      </button>
    );
  }

  return (
    <>
      {glyph}
      {body}
    </>
  );
};

/**
 * Initials for the centre badge, e.g. "Alexandra Bennett" -> "AB".
 *
 * @param {string} name Full name.
 * @return {string} One or two uppercase letters.
 */
const initials = (name = "") => {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return "";
  }

  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] || "" : "";

  return (first + last).toUpperCase();
};

/**
 * The QR section.
 *
 * Structured as a panel that belongs to the card: an eyebrow label, the code on
 * its own plate, and an optional caption. Every colour, radius and shadow comes
 * from the custom properties the card emits (see src/utils/qrStyle.js), so the
 * section inherits whichever theme it lands in instead of carrying its own look.
 *
 * The SVG itself is generated in PHP, so no QR library ships to the frontend.
 *
 * @param {Object} props       Component props.
 * @param {Object} props.attributes Block attributes, for the badge and labels.
 * @param {string} props.variant   Layout hint: "panel" (default) or "bare".
 * @return {JSX.Element|null} QR section, or null when the card has no QR.
 */
const QrPanel = ({ attributes = {}, variant = "panel" }) => {
  const runtime = useCardRuntime();
  const qr = runtime?.qr;

  if (!qr?.svg) {
    return null;
  }

  const settings = attributes?.qr || {};
  const label = settings.label ?? __("Scan to connect", "business-card-block");
  const caption = qr.caption || "";
  const badge = settings.badge || "none";

  // A logo reads better than letters when one is set; initials are the
  // fallback so the badge never renders empty.
  const logo = attributes?.logo?.url || "";
  const mark = "logo" === badge && logo ? "logo" : "initials" === badge || ("logo" === badge && !logo) ? "initials" : "";
  const letters = initials(attributes?.name);

  return (
    <div className={`bcb-qr bcb-qr--${variant}`}>
      {label ? <p className="bcb-qr-label">{label}</p> : null}

      <div className="bcb-qr-plate">
        <div className="bcb-qr-image" dangerouslySetInnerHTML={{ __html: sanitizeSVG(qr.svg) }} />

        {"logo" === mark && (
          <span className="bcb-qr-badge bcb-qr-badge--logo">
            <img src={logo} alt="" />
          </span>
        )}
        {"initials" === mark && letters && (
          <span className="bcb-qr-badge" aria-hidden="true">
            {letters}
          </span>
        )}
      </div>

      {caption ? <p className="bcb-qr-caption">{caption}</p> : null}
    </div>
  );
};

/**
 * The in-flow QR, as every card has rendered it until now.
 *
 * Stands down in flip mode: there the code is the whole point of the back face,
 * so rendering it on the front as well would duplicate it.
 *
 * @param {Object} props            Component props.
 * @param {Object} props.attributes Block attributes.
 * @param {string} props.variant    Panel variant class suffix.
 * @return {JSX.Element|null} The QR panel, or null.
 */
export const CardQR = ({ attributes = {}, variant = "panel" }) => {
  const mode = attributes?.qr?.display;

  if (attributes?.qr?.enable && ("flip" === mode || "reveal" === mode)) {
    return null;
  }

  return <QrPanel attributes={attributes} variant={variant} />;
};

/**
 * The interactive flip.
 *
 * Front is the existing card, rendered exactly as it is today — this component
 * adds no markup around it in standard mode, so a card that has not opted in is
 * byte-for-byte unchanged. In flip mode the same card becomes the front face and
 * the QR gets a back face whose shell is emitted by the card's own Style.js
 * (see src/utils/qrModeStyle.js), so the reverse looks like the same card.
 *
 * Three ways in, because hover alone excludes touch and keyboard users:
 *   - pointer hover (CSS only, no JS involved)
 *   - tap or click anywhere on the card that is not already a link or button
 *   - a real toggle button, which is also the keyboard and screen-reader path
 *
 * @param {Object} props               Component props.
 * @param {Object} props.attributes    Block attributes.
 * @param {JSX.Element} props.children The card, used as the front face.
 * @return {JSX.Element} The card, wrapped only when flip mode is on.
 */
const CardFlip = ({ attributes = {}, children }) => {
  const runtime = useCardRuntime();
  const qr = attributes?.qr || {};
  const [flipped, setFlipped] = useState(false);

  const active = "flip" === qr.display && qr.enable && Boolean(runtime?.qr?.svg);

  // Standard display, QR switched off, or no code to show: hand back the card
  // untouched. No wrapper, no classes, no behaviour change.
  if (!active) {
    return children;
  }

  const toggle = () => setFlipped((v) => !v);

  // A tap on the card flips it, but not when it lands on something that already
  // does something — a phone number, an email, the copy button.
  const onCardClick = (event) => {
    if (event.target.closest("a, button")) {
      return;
    }
    toggle();
  };

  const onKeyDown = (event) => {
    if ("Enter" === event.key || " " === event.key) {
      event.preventDefault();
      toggle();
    }
  };

  const hint = qr.backHint || "";

  return (
    <div className="bcb-flip-wrap">
      <div
        className={`bcb-flip${flipped ? " is-flipped" : ""}`}
        onClick={onCardClick}
        onKeyDown={onKeyDown}
      >
        <div className="bcb-flip-inner">
          <div className="bcb-flip-face bcb-flip-front">{children}</div>

          {/* Both faces stay in the accessibility tree: nothing here should be
              reachable only by hovering. */}
          <div className="bcb-flip-face bcb-flip-back">
            <div className="bcb-flip-backCard">
              <div className="bcb-flip-backInner">
                <QrPanel attributes={attributes} variant="flip" />
              </div>
            </div>
          </div>
        </div>

        {hint ? (
          <span className="bcb-flip-hint" aria-hidden="true">
            {hint}
          </span>
        ) : null}
      </div>

      <button
        type="button"
        className="bcb-flip-toggle"
        onClick={toggle}
        aria-pressed={flipped}
      >
        {flipped
          ? __("Show contact details", "business-card-block")
          : __("Show QR code", "business-card-block")}
      </button>
    </div>
  );
};

/**
 * A compact QR glyph for the reveal trigger.
 *
 * Drawn rather than imported: three finder squares and a scatter of modules
 * read as a QR code at 18px, and it costs nothing.
 *
 * @return {JSX.Element} Inline SVG.
 */
const QrGlyph = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M3 3h7v7H3V3zm2 2v3h3V5H5zM14 3h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5z" />
    <path d="M13 13h2v2h-2v-2zm4 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-4 2h2v2h-2v-2zm4 2h2v2h-2v-2zm-6 2h2v2h-2v-2z" />
  </svg>
);

/**
 * The reveal presentation.
 *
 * A small QR glyph sits in a corner of the card, out of the way of the
 * identity and contact rows. Hovering it expands an overlay across the whole
 * card, so the code gets real size without occupying the layout when it is not
 * wanted. A close button returns to the card content.
 *
 * Hover is handled in CSS. JavaScript only tracks the pinned state, which is
 * what makes the pattern work on touch and from the keyboard: tapping or
 * pressing the trigger keeps the overlay open until it is dismissed.
 *
 * @param {Object} props               Component props.
 * @param {Object} props.attributes    Block attributes.
 * @param {JSX.Element} props.children The card.
 * @return {JSX.Element} The card with its overlay.
 */
const CardReveal = ({ attributes = {}, children }) => {
  const qr = attributes?.qr || {};
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelId = useRef(`bcb-qr-panel-${Math.random().toString(36).slice(2, 9)}`);

  const label = qr.label || __("Scan to connect", "business-card-block");
  const corner = qr.triggerPosition || "top-right";

  // Escape closes, and focus goes back to the trigger so keyboard users are
  // not dropped at the top of the document.
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const onKey = (event) => {
      if ("Escape" === event.key) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={`bcb-reveal is-${corner}${open ? " is-open" : ""}`}>
      <div className="bcb-reveal-card">{children}</div>

      <button
        type="button"
        ref={triggerRef}
        className="bcb-reveal-trigger"
        aria-expanded={open}
        aria-controls={panelId.current}
        onClick={() => setOpen((v) => !v)}
      >
        <QrGlyph />
        <span className="bcb-sr-only">
          {open ? __("Hide QR code", "business-card-block") : __("Show QR code", "business-card-block")}
        </span>
      </button>

      {/* Kept in the DOM rather than mounted on demand: the code is real
          content, and it must be reachable without hovering. */}
      <div className="bcb-reveal-panel" id={panelId.current}>
        <div className="bcb-reveal-panelInner">
          <QrPanel attributes={attributes} variant="reveal" />
        </div>

        <button
          type="button"
          className="bcb-reveal-close"
          onClick={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        >
          <span aria-hidden="true">×</span>
          <span className="bcb-sr-only">
            {__("Close and show contact details", "business-card-block")}
          </span>
        </button>
      </div>

      <span className="bcb-sr-only">{label}</span>
    </div>
  );
};

/**
 * Chooses how the QR is presented, and adds nothing when it is not needed.
 *
 * Standard display returns the card exactly as it was handed in — no wrapper,
 * no classes, no behaviour — so a card that never opted in is unchanged.
 *
 * @param {Object} props               Component props.
 * @param {Object} props.attributes    Block attributes.
 * @param {JSX.Element} props.children The card.
 * @return {JSX.Element} The card, wrapped only when a mode asks for it.
 */
export const CardPresentation = ({ attributes = {}, children }) => {
  const runtime = useCardRuntime();
  const qr = attributes?.qr || {};

  // No code to show means nothing to present, whatever the mode says.
  if (!qr.enable || !runtime?.qr?.svg) {
    return children;
  }

  if ("flip" === qr.display) {
    return <CardFlip attributes={attributes}>{children}</CardFlip>;
  }

  if ("reveal" === qr.display) {
    return <CardReveal attributes={attributes}>{children}</CardReveal>;
  }

  return children;
};

/**
 * The vCard download button.
 *
 * The .vcf body is built in PHP so the file the visitor saves is identical to
 * the one the QR encodes.
 *
 * @param {Object} props            Component props.
 * @param {Object} props.attributes Block attributes.
 * @param {boolean} props.isEditor  Whether this is the editor preview.
 * @return {JSX.Element|null} Button, or null when downloads are off.
 */
export const DownloadButton = ({ attributes, isEditor = false, fallbackLabel = "" }) => {
  const runtime = useCardRuntime();

  if (!attributes?.businessCard?.isDownloadBtn) {
    return null;
  }

  // Some industry cards ship a call to action of their own — "Book Appointment",
  // "Get a Free Quote" — so the default is passed in rather than assumed.
  const label =
    attributes?.businessCard?.downloadLabel ||
    fallbackLabel ||
    __("Save Contact", "business-card-block");
  const vcard = runtime?.vcard;

  const onDownload = () => {
    if (!vcard?.text) {
      return;
    }

    // No byte-order mark. RFC 2426 has no provision for one, and a strict
    // reader sees the first token as "U+FEFF BEGIN" rather than "BEGIN" and
    // rejects the whole file — Windows Contacts does exactly that. The encoding
    // is declared on the blob instead, which is where vCard 3.0 expects it.
    const blob = new Blob([vcard.text], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = vcard.filename || "contact.vcf";
    document.body.appendChild(a);
    a.click();
    a.remove();

    // Revoke on the next tick; Safari cancels the download if the URL dies
    // synchronously.
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className="bcb-btn-container">
      <button
        type="button"
        className="bcb-download-btn"
        onClick={isEditor ? undefined : onDownload}
        disabled={!isEditor && !vcard?.text}
      >
        {label}
      </button>
    </div>
  );
};

/**
 * Fetch a preview payload for the editor.
 *
 * Debounced, because it runs on every attribute change while typing. The
 * request is cheap on the server (the QR encoder memoises), but there is no
 * reason to issue one per keystroke.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object} Runtime value in the same shape as the frontend payload.
 */
export const useEditorRuntime = (attributes) => {
  const [runtime, setRuntime] = useState({ contacts: [], links: true });
  const latest = useRef(0);

  useEffect(() => {
    const handle = setTimeout(() => {
      const token = ++latest.current;

      apiFetch({
        path: "/business-card/v1/preview",
        method: "POST",
        data: { attributes },
      })
        .then((data) => {
          // Ignore a response that a newer edit has already superseded.
          if (token !== latest.current) {
            return;
          }
          setRuntime({
            contacts: data?.contacts || [],
            vcard: data?.vcard || null,
            qr: data?.qr || null,
            links: attributes?.contactLinks !== false,
          });
        })
        .catch(() => {
          if (token === latest.current) {
            setRuntime({ contacts: [], links: false });
          }
        });
    }, 400);

    return () => clearTimeout(handle);
  }, [JSON.stringify(attributes)]);

  return runtime;
};
