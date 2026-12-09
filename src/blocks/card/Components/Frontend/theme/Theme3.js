import { prefix } from "../../../../../utils/data";
import { escapeHTML, sanitizeURL, sanitizeSVG } from "../../../../../../../bpl-tools/utils/common";
import { CardQR, ContactRow } from "../../../../../utils/cardRuntime";
import AvatarComponent from "../../Common/Image/AvatarComponent";
import LogoComponent from "../../Common/Image/LogoComponent";

const Theme3 = ({ attributes }) => {
  const {
    name,
    title,
    contacts,
    secondaryColor,
    theme = "",
    businessCard,
    socials,
    isHeaderSep,
  } = attributes;

  return (
    <div className={`${prefix} ${theme}`}>
      <div className="bcb-card-content">
        <div className="header">
          {(attributes.showLogo || attributes.showAvatar) && (
            <div className={`bcb-header-images layout-${attributes.brandingLayout || 'overlap'}`}>
              <AvatarComponent attributes={attributes} />
              <LogoComponent attributes={attributes} />
            </div>
          )}
          <div className="bcb-header-text">
            {name && (
              <h3
                className="name"
                dangerouslySetInnerHTML={{ __html: escapeHTML(name) }}
              />
            )}

            {title && (
              <p
                className="title"
                dangerouslySetInnerHTML={{ __html: escapeHTML(title) }}
              />
            )}
            
            {isHeaderSep && <span className="separator"></span>}
          </div>

          {businessCard?.tagline && (
            <p
              className="tagline"
              dangerouslySetInnerHTML={{
                __html: escapeHTML(businessCard.tagline),
              }}
            />
          )}
        </div>

        <div className="contacts">
          {contacts?.length > 0 &&
            contacts.map((contact, index) => {
              const { text } = contact;

              return (
                <div key={index} className="contact">
                  <ContactRow contact={contact} index={index}>
                    <p
                      className="text"
                      dangerouslySetInnerHTML={{ __html: escapeHTML(text) }}
                    />
                  </ContactRow>
                </div>
              );
            })}
        </div>
      </div>

      <div className="card-sidebar" style={{ backgroundColor: secondaryColor }}>
        <div className="sidebar-content">
          {businessCard?.company && (
            <p
              className="company"
              dangerouslySetInnerHTML={{
                __html: escapeHTML(businessCard.company),
              }}
            />
          )}

          <CardQR attributes={attributes} />

          <div className="social-icons">
            {socials?.length > 0 &&
              socials.map((social, index) => {
                const { icon, link, openInNewTab } = social;

                return (
                  <div key={index} className="social-icon">
                    <a
                      href={sanitizeURL(link) || undefined}
                      target={openInNewTab ? "_blank" : ""}
                      rel="noopener noreferrer"
                    >
                      <span
                        className="icon"
                        dangerouslySetInnerHTML={{ __html: sanitizeSVG(icon) }}
                      />
                    </a>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Theme3;
