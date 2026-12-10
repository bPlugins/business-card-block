import { __ } from "@wordpress/i18n";

import {
  PanelBody,
  SelectControl,
  TextControl,
  ToggleControl,
  RangeControl,
  Button,
  __experimentalUnitControl as UnitControl,
} from "@wordpress/components";
import { MediaUpload, MediaUploadCheck } from "@wordpress/block-editor";

import { Badge, HelpPanel, ItemsPanel, Label } from "../../../../../../../../bpl-tools/Components";

import {
  pxUnit,
  perUnit,
  emUnit,
  remUnit,
} from "../../../../../../../../bpl-tools/utils/options";

import {
  getOptions,
  qrSourceOptions,
  qrEccOptions,
  schemaTypeOptions,
  qrBadgeOptions,
  qrDisplayOptions,
  qrBackPositionOptions,
  qrTriggerPositionOptions,
} from "../../../../../../utils/options";
import { themeSwitch } from "../../../../../../utils/functions";
import { PremiumNote } from "../../../../../../utils/premiumUI";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import ContactItemSettings from "./ContactItemSettings";
import SocialItemSetting from "./SocialItemSetting";
import Animations from './Animations';
const General = ({
  attributes,
  setAttributes,
  activeIndex,
  setActiveIndex,
  socialActiveIndex,
  setSocialActiveIndex,
}) => {
  const {
    businessCard,
    name,
    title,
    width,
    theme,
    showAvatar,
    showLogo,
    qr = {},
    contactLinks = true,
    schemaEnabled = true,
    schemaType = "auto",
  } = attributes;

  const updateQr = (val, key) => setAttributes({ qr: { ...qr, [key]: val } });

  const contactItemProps = {
    attributes,
    setAttributes,
    arrKey: "contacts",
    activeIndex,
    setActiveIndex,
  };

  return (
    <>
      <HelpPanel
        slug="business-card-block"
        docsLink="https://bblockswp.com/docs/business-card-block"
      />
      <PanelBody
        className="bPlPanelBody"
        title={
          <>
            {__("Themes", "business-card-block")}
            <Badge color="#fff" background="#00B809" />
          </>
        }
        initialOpen={true}
      >
        <SelectControl
          value={theme}
          options={getOptions("themes")}
          onChange={(val) => setAttributes(themeSwitch(val, attributes))}
          help={__(
            "Some settings will be change when you will change the Theme.",
            "business-card-block"
          )}
        />

        <PremiumNote>
          {__(
            "Themes 4, 5, 6, 7 and 8, and fourteen profession cards - Real Estate, Doctor, Restaurant, Attorney, Photographer, Personal Trainer, Salon, Contractor, SaaS Founder, Educator, Automotive, Barber, Architect and Veterinarian - are available in the Premium version.",
            "business-card-block"
          )}
        </PremiumNote>
      </PanelBody>
      <PanelBody
        className="bPlPanelBody"
        title={__("Layout Settings", "business-card-block")}
        initialOpen={true}
      >
        <UnitControl
          label={__("Width:", "business-card-block")}
          labelPosition="left"
          value={width}
          onChange={(val) => setAttributes({ width: val })}
          units={[pxUnit(), perUnit(), emUnit(), remUnit()]}
        />
        <small>{__("Keep width 0, to auto width.", "business-card-block")}</small>
        <UnitControl
          className="mt15"
          label={__("Min-Height:", "business-card-block")}
          labelPosition="left"
          value={businessCard?.height}
          onChange={(v) =>
            setAttributes({
              businessCard: updateData(businessCard, v, "height"),
            })
          }
          units={[pxUnit(), perUnit(), emUnit(), remUnit()]}
        />
        <small>{__("Keep Height 0, to auto Height.", "business-card-block")}</small>

        {/* <small>
          {__("Keep width & height 0 to auto size.", "business-card-block")}
        </small> */}
        <ToggleControl
          className="mt15"
          label={__("Show/Hide Download Button", "business-card-block")}
          checked={businessCard?.isDownloadBtn}
          onChange={(v) =>
            setAttributes({
              businessCard: updateData(businessCard, v, "isDownloadBtn"),
            })
          }
        />

        {businessCard?.isDownloadBtn && (
          <TextControl
            label={__("Download Button Label", "business-card-block")}
            value={businessCard?.downloadLabel ?? ""}
            maxLength={40}
            placeholder={__("Save Contact", "business-card-block")}
            onChange={(v) =>
              setAttributes({
                businessCard: updateData(businessCard, v, "downloadLabel"),
              })
            }
          />
        )}
      </PanelBody>

      <PanelBody
        className="bPlPanelBody"
        title={
          <>
            {__("QR Code", "business-card-block")}
            <Badge color="#fff" background="#00B809" />
          </>
        }
        initialOpen={false}
      >
        <ToggleControl
          label={__("Show QR Code", "business-card-block")}
          checked={!!qr?.enable}
          onChange={(v) => updateQr(v, "enable")}
          help={__(
            "Adds a scannable code so visitors can save your details with a phone camera.",
            "business-card-block"
          )}
        />

        {qr?.enable && (
          <>
            <SelectControl
              className="mt15"
              label={__("Encode:", "business-card-block")}
              labelPosition="left"
              value={qr?.source || "vcard"}
              options={qrSourceOptions}
              onChange={(v) => updateQr(v, "source")}
              help={
                "url" === qr?.source
                  ? __("Scanning opens the page this card sits on.", "business-card-block")
                  : "custom" === qr?.source
                    ? __("Scanning opens the URL you enter below.", "business-card-block")
                    : __(
                      "Scanning saves your contact straight to the phone's address book.",
                      "business-card-block"
                    )
              }
            />

            {"custom" === qr?.source && (
              <TextControl
                label={__("Custom URL", "business-card-block")}
                value={qr?.custom || ""}
                maxLength={255}
                placeholder="https://example.com"
                onChange={(v) => updateQr(v, "custom")}
              />
            )}

            <RangeControl
              className="mt15"
              label={__("Size (px)", "business-card-block")}
              value={qr?.size || 140}
              min={64}
              max={512}
              step={4}
              onChange={(v) => updateQr(v, "size")}
            />

            <SelectControl
              label={__("Error Correction:", "business-card-block")}
              labelPosition="left"
              value={qr?.ecc || "M"}
              options={qrEccOptions}
              onChange={(v) => updateQr(v, "ecc")}
              help={__(
                "Higher levels survive scuffs and logos but make the code denser.",
                "business-card-block"
              )}
            />

            <TextControl
              className="mt15"
              label={__("Label", "business-card-block")}
              value={qr?.label ?? ""}
              maxLength={40}
              placeholder={__("Scan to connect", "business-card-block")}
              help={__("Small heading above the code. Leave empty to hide it.", "business-card-block")}
              onChange={(v) => updateQr(v, "label")}
            />

            <TextControl
              className="mt15"
              label={__("Caption", "business-card-block")}
              value={qr?.caption || ""}
              maxLength={80}
              placeholder={__("Save my contact instantly", "business-card-block")}
              onChange={(v) => updateQr(v, "caption")}
            />

            <SelectControl
              className="mt15"
              label={__("Centre mark:", "business-card-block")}
              labelPosition="left"
              value={qr?.badge || "none"}
              options={qrBadgeOptions}
              onChange={(v) => updateQr(v, "badge")}
              help={__(
                "Places a small mark in the middle of the code. Error correction is raised automatically to keep it scannable.",
                "business-card-block"
              )}
            />

            <SelectControl
              className="mt15"
              label={__("QR display:", "business-card-block")}
              labelPosition="left"
              value={qr?.display || "standard"}
              options={qrDisplayOptions}
              onChange={(v) => updateQr(v, "display")}
              help={
                "flip" === qr?.display
                  ? __(
                      "The card keeps its front as it is; the code moves to the back. Hover on desktop, tap on touch, or use the button below the card.",
                      "business-card-block"
                    )
                  : __("The code sits in the card, where it does today.", "business-card-block")
              }
            />

            {"reveal" === qr?.display && (
              <SelectControl
                label={__("Icon position:", "business-card-block")}
                labelPosition="left"
                value={qr?.triggerPosition || "top-right"}
                options={qrTriggerPositionOptions}
                onChange={(v) => updateQr(v, "triggerPosition")}
                help={__(
                  "Where the small QR icon sits on the card. Hovering it opens the code over the whole card; a close button returns to the details.",
                  "business-card-block"
                )}
              />
            )}

            {"flip" === qr?.display && (
              <>
                <SelectControl
                  label={__("Position on the back:", "business-card-block")}
                  labelPosition="left"
                  value={qr?.backPosition || "center"}
                  options={qrBackPositionOptions}
                  onChange={(v) => updateQr(v, "backPosition")}
                />

                {"custom" === qr?.backPosition && (
                  <>
                    <RangeControl
                      label={__("Horizontal (%)", "business-card-block")}
                      value={typeof qr?.backX === "number" ? qr.backX : 50}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(v) => updateQr(v, "backX")}
                    />
                    <RangeControl
                      label={__("Vertical (%)", "business-card-block")}
                      value={typeof qr?.backY === "number" ? qr.backY : 50}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(v) => updateQr(v, "backY")}
                    />
                  </>
                )}

                <TextControl
                  className="mt15"
                  label={__("Front hint", "business-card-block")}
                  value={qr?.backHint ?? ""}
                  maxLength={40}
                  placeholder={__("Hover to scan", "business-card-block")}
                  help={__(
                    "Optional cue under the card so visitors know there is a back. Leave empty to hide it.",
                    "business-card-block"
                  )}
                  onChange={(v) => updateQr(v, "backHint")}
                />
              </>
            )}

          </>
        )}
      </PanelBody>

      <PanelBody
        initialOpen={false}
        className="bPlPanelBody"
        title={
          <>
            {__("Images", "business-card-block")}

          </>
        }
      >
        <ToggleControl
          label={__("Show Profile Avatar", "business-card-block")}
          checked={showAvatar}
          onChange={(val) => setAttributes({ showAvatar: val })}
        />
        <ToggleControl
          label={__("Show Company Logo", "business-card-block")}
          checked={showLogo}
          onChange={(val) => setAttributes({ showLogo: val })}
        />

        <MediaUploadCheck>
          <div className="bcb-image-uploader mt15">
            <Label>{__("Profile Avatar", "business-card-block")}</Label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
              <MediaUpload
                onSelect={(media) => setAttributes({
                  avatar: { ...attributes.avatar, url: media.url, id: media.id },
                  showAvatar: true
                })}
                allowedTypes={["image"]}
                value={attributes.avatar?.id}
                render={({ open }) => (
                  <Button variant="secondary" onClick={open} style={{ height: 'auto', padding: '5px' }}>
                    {!attributes.avatar?.url ? __("Upload Avatar", "business-card-block") : <img src={attributes.avatar.url} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />}
                  </Button>
                )}
              />
              {attributes.avatar?.url && (
                <Button isDestructive onClick={() => setAttributes({ avatar: { ...attributes.avatar, url: '', id: 0 } })}>
                  {__("Remove", "business-card-block")}
                </Button>
              )}
            </div>
          </div>

          <div className="bcb-image-uploader mt15">
            <Label>{__("Company Logo", "business-card-block")}</Label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
              <MediaUpload
                onSelect={(media) => setAttributes({
                  logo: { ...attributes.logo, url: media.url, id: media.id },
                  showLogo: true
                })}
                allowedTypes={["image"]}
                value={attributes.logo?.id}
                render={({ open }) => (
                  <Button variant="secondary" onClick={open} style={{ height: 'auto', padding: '5px' }}>
                    {!attributes.logo?.url ? __("Upload Logo", "business-card-block") : <img src={attributes.logo.url} style={{ height: '40px', objectFit: 'contain' }} />}
                  </Button>
                )}
              />
              {attributes.logo?.url && (
                <Button isDestructive onClick={() => setAttributes({ logo: { ...attributes.logo, url: '', id: 0 } })}>
                  {__("Remove", "business-card-block")}
                </Button>
              )}
            </div>
          </div>
        </MediaUploadCheck>
      </PanelBody>
      <PanelBody
        initialOpen={false}
        className="bPlPanelBody"
        title={__("Header", "business-card-block")}
      >
        <TextControl
          label="Name"
          value={name}
          maxLength={50}
          onChange={(val) =>
            setAttributes({
              name: val,
            })
          }
        />
        <TextControl
          label="Title"
          value={title}
          maxLength={50}
          onChange={(val) =>
            setAttributes({
              title: val,
            })
          }
        />
        {theme === "theme3" && (
          <TextControl
            label="Tagline"
            value={businessCard?.tagline}
            maxLength={100}
            onChange={(v) =>
              setAttributes({
                businessCard: updateData(businessCard, v, "tagline"),
              })
            }
          />
        )}
        <TextControl
          label={__("Company", "business-card-block")}
          value={businessCard?.company ?? ""}
          maxLength={50}
          placeholder={__("Company name", "business-card-block")}
          onChange={(v) =>
            setAttributes({
              businessCard: updateData(businessCard, v, "company"),
            })
          }
        />
      </PanelBody>

      <PanelBody
        className="bPlPanelBody"
        title={__("Contacts", "business-card-block")}
        initialOpen={false}
      >
        <ItemsPanel
          {...contactItemProps}
          newItem={{
            type: "address",
            icon: {
              svg: window.businessCardBlockContactTypes?.address?.icon || "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 384 512'><path d='M215.7 499.2C267 435 384 279.4 384 192C384 86 298 0 192 0S0 86 0 192c0 87.4 117 243 168.3 307.2c12.3 15.3 35.1 15.3 47.4 0zM192 128a64 64 0 1 1 0 128 64 64 0 1 1 0-128z'/></svg>",
            },
            text: "",
          }}
          ItemSettings={ContactItemSettings}
          itemLabel="Contact"
          // design="single"
          design="sortable"
        />

        <ToggleControl
          className="mt15"
          label={__("Make contacts clickable", "business-card-block")}
          checked={contactLinks !== false}
          onChange={(v) => setAttributes({ contactLinks: v })}
          help={__(
            "Phone, email, website and messaging rows become tap-to-action links. IMO and WeChat get a copy button instead, as they have no web link.",
            "business-card-block"
          )}
        />
      </PanelBody>

      <PanelBody
        className="bPlPanelBody"
        title={
          <>
            {__("SEO / Structured Data", "business-card-block")}
            <Badge color="#fff" background="#00B809" />
          </>
        }
        initialOpen={false}
      >
        <ToggleControl
          label={__("Output Schema.org markup", "business-card-block")}
          checked={schemaEnabled !== false}
          onChange={(v) => setAttributes({ schemaEnabled: v })}
          help={__(
            "Adds JSON-LD describing this card so search engines can read it. The card itself is drawn with JavaScript, which crawlers do not run.",
            "business-card-block"
          )}
        />

        {schemaEnabled !== false && (
          <SelectControl
            className="mt15"
            label={__("Describe this card as:", "business-card-block")}
            labelPosition="left"
            value={schemaType || "auto"}
            options={schemaTypeOptions}
            onChange={(v) => setAttributes({ schemaType: v })}
            help={__(
              "Automatic uses Person when a name is set, otherwise Organization.",
              "business-card-block"
            )}
          />
        )}
      </PanelBody>

      {theme === "theme3" && (
        <PanelBody
          initialOpen={false}
          className="bPlPanelBody"
          title={__("Socials", "business-card-block")}
        >
          <ItemsPanel
            {...{ attributes, setAttributes }}
            arrKey="socials"
            activeIndex={socialActiveIndex}
            setActiveIndex={setSocialActiveIndex}
            newItem={{
              icon: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path d=\"M326.6 193.3L385.3 134.6c46.9-46.9 122.9-46.9 169.8 0s46.9 122.9 0 169.8l-58.7 58.7c-46.9 46.9-122.9 46.9-169.8 0-11-11-19.4-23.7-25-37.3l49.8-19.9c3.3 8 8.1 15.3 14.1 21.3 21 21 55 21 76 0l58.7-58.7c21-21 21-55 0-76s-55-21-76 0l-58.7 58.7c-21 21-55 21-76 0-3.2-3.2-6.1-6.7-8.6-10.4l-49.8 19.9c8.2 18.2 20.3 34.6 35.8 50.1 46.9 46.9 122.9 46.9 169.8 0l58.7-58.7c46.9-46.9 46.9-122.9 0-169.8s-122.9-46.9-169.8 0l-58.7 58.7c-11 11-19.4 23.7-25 37.3l49.8 19.9c3.3-8 8.1-15.3 14.1-21.3 21-21 55-21 76 0l58.7 58.7c21 21 21 55 0 76s55 21 76 0l58.7-58.7c21-21 55-21 76 0z\"/></svg>",
              link: "https://example.com",
            }}
            ItemSettings={SocialItemSetting}
            design="sortable"
            // title="name"
            itemLabel="Social"
          />
        </PanelBody>
      )}



      <Animations
        {...{
          attributes,
          setAttributes,

        }}
      />



    </>
  );
};

export default General;
