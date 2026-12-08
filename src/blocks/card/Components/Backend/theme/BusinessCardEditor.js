import { __ } from "@wordpress/i18n";
import { RichText } from "@wordpress/block-editor";

import { prefix } from "../../../../../utils/data";
import AvatarComponent from "../../Common/Image/AvatarComponent";
import LogoComponent from "../../Common/Image/LogoComponent";
import { CardQR, ContactRow } from "../../../../../utils/cardRuntime";

const BusinessCardEditor = ({
  attributes,
  activeIndex,
  setActiveIndex,
  updateContact,
  setAttributes,
}) => {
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
          <RichText
            className="name"
            tagName="h3"
            value={name}
            onChange={(val) => setAttributes({ name: val })}
            placeholder={__("Person Name", "business-card-block")}
            inlineToolbar
          />

          <RichText
            className="title"
            tagName="p"
            value={title}
            onChange={(val) => setAttributes({ title: val })}
            placeholder={__("Job Title", "business-card-block")}
            inlineToolbar
          />

          {businessCard?.company && (
            <RichText
              className="company"
              tagName="p"
              value={businessCard.company}
              onChange={(val) =>
                setAttributes({
                  businessCard: { ...businessCard, company: val },
                })
              }
              placeholder={__("Company", "business-card-block")}
              inlineToolbar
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
              <div
                key={index}
                className={`contact ${
                  index === activeIndex ? "bPlNowEditing" : ""
                }`}
                onClick={() => setActiveIndex(index)}
              >
                <ContactRow contact={contact} index={index}>
                  <RichText
                    className="text"
                    tagName="p"
                    value={text}
                    onChange={(val) => updateContact(index, val, "text")}
                    placeholder={__("Text", "business-card-block")}
                    inlineToolbar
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

export default BusinessCardEditor;
