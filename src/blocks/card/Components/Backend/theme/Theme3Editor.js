import { prefix } from "../../../../../utils/data";
import { RichText } from "@wordpress/block-editor";
import AvatarComponent from "../../Common/Image/AvatarComponent";
import LogoComponent from "../../Common/Image/LogoComponent";
import { __ } from "@wordpress/i18n";
import { CardQR, ContactRow } from "../../../../../utils/cardRuntime";
import { sanitizeSVG } from "../../../../../../../bpl-tools/utils/common";
const Theme3Editor = ({
  attributes,
  setSocialActiveIndex,
  socialActiveIndex,
  activeIndex,
  setActiveIndex,
  updateContact,
  setAttributes,
}) => {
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
            {isHeaderSep && <span className="separator"></span>}
          </div>

          {businessCard.tagline && (
            <RichText
              className="tagline"
              tagName="p"
              value={businessCard.tagline}
              onChange={(val) =>
                setAttributes({
                  businessCard: { ...businessCard, tagline: val },
                })
              }
              placeholder="Tagline"
              inlineToolbar
            />
          )}
        </div>

        <div className="contacts">
          {contacts?.length &&
            contacts.map((contact, index) => {
              const { text } = contact;

              return (
                <div
                  key={index}
                  className={`contact ${index === activeIndex ? "bPlNowEditing" : ""
                    }`}
                  onClick={() => setActiveIndex(index)}
                >
                  <ContactRow contact={contact} index={index}>
                    <RichText
                      className="text"
                      tagName="p"
                      value={text}
                      onChange={(val) => updateContact(index, val, "text")}
                      placeholder="Contact info"
                      inlineToolbar
                    />
                  </ContactRow>
                </div>
              );
            })}
        </div>
      </div>

      <div className="card-sidebar" style={{ backgroundColor: secondaryColor }}>
        <div className="sidebar-content">
          <RichText
            className="company"
            tagName="p"
            value={businessCard?.company}
            onChange={(val) =>
              setAttributes({
                businessCard: { ...businessCard, company: val },
              })
            }
            placeholder="Company"
            inlineToolbar
          />


          <CardQR attributes={attributes} />
          <div className="social-icons">
            {socials?.length &&
              socials.map((social, index) => {
                const { icon } = social;

                return (
                  <div
                    key={index}
                    className={`social-icon ${index === socialActiveIndex ? "bPlNowEditing" : ""
                      }`}
                    onClick={() => setSocialActiveIndex(index)}
                  >
                    <span
                      className="icon"
                      dangerouslySetInnerHTML={{ __html: sanitizeSVG(icon) }}
                    />
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Theme3Editor;
