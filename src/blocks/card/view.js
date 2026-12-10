// First: hooks under the old names reach the new ones (utils/legacyHooks.js).
import "../../utils/legacyHooks";
import { createRoot } from "react-dom/client";

import "./style.scss";
import Style from "./Components/Common/Style";
import Theme from "./Components/Common/theme/theme";
import { withKnownTheme } from "../../utils/options";
import {
  CardPresentation,
  CardRuntimeProvider,
  DownloadButton,
  readPayload,
} from "../../utils/cardRuntime";


/**
 * Hydrate every un-mounted card inside `root`.
 *
 * Exposed on window so hosts that inject markup after page load — the
 * Elementor editor preview, chiefly — can mount cards their own way.
 *
 * @param {ParentNode} root Subtree to search. Defaults to the document.
 */
const mountCards = (root = document) => {
  const businessCardEls = root.querySelectorAll(".wp-block-business-card");

  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15, // Trigger when 15% of the card is visible
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      const isReplay = entry.target.dataset.replay === "true";

      if (entry.isIntersecting) {
        entry.target.classList.add("bcb-is-visible");
        if (!isReplay) {
          observer.unobserve(entry.target); // Play once
        }
      } else if (isReplay) {
        // Remove class when out of view so it can animate again next time
        entry.target.classList.remove("bcb-is-visible");
      }
    });
  }, observerOptions);

  businessCardEls.forEach((businessCardEl) => {
    observer.observe(businessCardEl);

    let attributes;
    try {
      // A design this install does not draw is shown as Default.
      attributes = withKnownTheme(JSON.parse(businessCardEl.dataset.attributes || "{}"));
    } catch (e) {
      return;
    }

    if (!attributes || Object.keys(attributes).length === 0) {
      return;
    }

    // Must happen before createRoot: the first render replaces the container's
    // children, and the payload script is one of them.
    const payload = readPayload(businessCardEl);

    const runtime = {
      contacts: payload.contacts || [],
      vcard: payload.vcard || null,
      qr: payload.qr || null,
      links: payload.links !== false,
    };


    // Set replay flag for IntersectionObserver
    if (attributes?.animations?.replay) {
      businessCardEl.dataset.replay = "true";
    }


    createRoot(businessCardEl).render(
      <CardRuntimeProvider value={runtime}>
        <Style attributes={attributes} id={businessCardEl.id} />
        <div>
          <CardPresentation attributes={attributes}>
            <Theme isEditor={false} attributes={attributes} />
          </CardPresentation>
          <DownloadButton attributes={attributes} />
        </div>

      </CardRuntimeProvider>,
    );

    businessCardEl?.removeAttribute("data-attributes");
  });
};

window.businessCardBlockMountCards = mountCards;

document.addEventListener("DOMContentLoaded", () => mountCards());
