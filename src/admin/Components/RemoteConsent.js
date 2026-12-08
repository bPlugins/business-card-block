import { useState } from "react";
import { __, sprintf } from "@wordpress/i18n";

/**
 * Holds back a tab that loads content from another site until the person
 * viewing it asks for it.
 *
 * Nothing inside is rendered, so nothing is requested, before the button is
 * pressed. The choice is remembered in this browser only (localStorage), per
 * service, and is never sent anywhere; "Stop loading it" forgets it again.
 *
 * @param {object} props
 * @param {string} props.id        Key the choice is remembered under.
 * @param {string} props.title     What the tab shows.
 * @param {string} props.host      The site the browser would contact.
 * @param {string} props.purpose   What is loaded from it, in a sentence.
 * @param {string} [props.privacy] Link to that site's privacy policy.
 * @param {Node}   props.children  The content that loads from that site.
 */
const RemoteConsent = ({ id, title, host, purpose, privacy, children }) => {
  const storageKey = `bcbRemoteConsent:${id}`;

  const [allowed, setAllowed] = useState(() => {
    try {
      return "yes" === window.localStorage.getItem(storageKey);
    } catch (e) {
      return false;
    }
  });

  const remember = (value) => {
    try {
      if (value) {
        window.localStorage.setItem(storageKey, "yes");
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch (e) {
      // Private windows can refuse storage; the choice then lasts until the page is left.
    }

    setAllowed(value);
  };

  if (allowed) {
    return (
      <>
        <p className="bcbRemoteConsentStop">
          {sprintf(
            /* translators: %s: Host name, e.g. bblockswp.com. */
            __("This tab loads content from %s.", "business-card-block"),
            host
          )}{" "}
          <button type="button" className="button-link" onClick={() => remember(false)}>
            {__("Stop loading it", "business-card-block")}
          </button>
        </p>
        {children}
      </>
    );
  }

  return (
    <div className="bcbRemoteConsent">
      <h2>{title}</h2>
      <p>{purpose}</p>
      <p>
        {sprintf(
          /* translators: %s: Host name, e.g. bblockswp.com. */
          __(
            "Nothing is loaded from %s until you choose to. Your browser will then contact that site, which sees your IP address and browser details; no data from your site is sent.",
            "business-card-block"
          ),
          host
        )}
        {privacy && (
          <>
            {" "}
            <a href={privacy} target="_blank" rel="noopener noreferrer">
              {__("Privacy policy", "business-card-block")}
            </a>
          </>
        )}
      </p>
      <button type="button" className="button button-primary" onClick={() => remember(true)}>
        {sprintf(
          /* translators: %s: Host name, e.g. bblockswp.com. */
          __("Load from %s", "business-card-block"),
          host
        )}
      </button>
    </div>
  );
};

export default RemoteConsent;
