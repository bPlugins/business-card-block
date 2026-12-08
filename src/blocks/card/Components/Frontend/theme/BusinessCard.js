import { prefix } from "../../../../../utils/data";
import { escapeHTML } from "../../../../../../../bpl-tools/utils/common";
import { CardQR, ContactRow } from "../../../../../utils/cardRuntime";
import AvatarComponent from "../../Common/Image/AvatarComponent";
import LogoComponent from "../../Common/Image/LogoComponent";

const BusinessCard = ({ attributes }) => {
  const { name, title, contacts, theme, isHeaderSep, businessCard } = attributes;

  return (
    <div className={`${prefix} ${theme}`}>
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

          {businessCard?.company && (
            <p
              className="company"
              dangerouslySetInnerHTML={{ __html: escapeHTML(businessCard.company) }}
            />
          )}

          {isHeaderSep && <span className="separator"></span>}
        </div>
      </div>

      <div className="contacts">
        {contacts?.length &&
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

      <CardQR attributes={attributes} />
    </div>
  );
};

export default BusinessCard;
