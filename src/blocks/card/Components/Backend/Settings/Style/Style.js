import { __ } from "@wordpress/i18n";

import {
  PanelBody,
  PanelRow,
  SelectControl,
  ToggleControl,
  RangeControl,
  TabPanel,
  __experimentalUnitControl as UnitControl,
} from "@wordpress/components";

import {
  Label,
  Background,
  ColorControl,
  BtnGroup,
  ColorsControl,
  SeparatorControl,
} from "../../../../../../../../bpl-tools/Components";
import { SpaceControl } from "../../../../../../../../bpl-tools/Components/Deprecated";

import { aligns } from "../../../../../../utils/options";
import { PremiumNote, PremiumOnlyPanel, ProSlot } from "../../../../../../utils/premiumUI";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import {
  emUnit,
  perUnit,
  pxUnit,
  remUnit,
} from "../../../../../../../../bpl-tools/utils/options";
import { IMAGE_FEATURES } from "../../../../../../utils/constants";

/**
 * The Style tab.
 *
 * Lists the settings this plugin draws. Business Card Block Pro, a separate
 * download, adds its own - typography, borders and shadows, the styling of
 * its own designs and of the download button - through the ProSlot and
 * PremiumOnlyPanel filters (`businessCardBlock.editor.<slot>`, `businessCardBlock.editor.panel.<slot>`).
 * Without it, each panel says in one line what Pro adds there.
 */
const Style = ({ attributes, setAttributes }) => {
  const {
    theme,
    background,
    padding,
    headerAlign,
    headerMargin,
    nameColor,
    titleColor,
    isHeaderSep,
    headerSep,
    contactIconColors,
    contactTextColor,
    businessCard,
    businessCardStyles,
    avatar,
    logo,
    brandingLayout,
  } = attributes;
  const { tagline, company, sidebarBg, contactIconSize } = businessCardStyles;

  // What every Pro slot is handed.
  const slotProps = { attributes, setAttributes };

  return (
    <>
      <PanelBody className="bPlPanelBody" title={__("Card", "business-card-block")}>
        <Background
          label={__("Background:", "business-card-block")}
          value={background}
          onChange={(val) => setAttributes({ background: val })}
        />
        {theme === "theme3" && (
          <Background
            label={__("Sidebar Background:", "business-card-block")}
            value={sidebarBg}
            onChange={(v) =>
              setAttributes({
                businessCardStyles: updateData(
                  businessCardStyles,
                  v,
                  "sidebarBg"
                ),
              })
            }
          />
        )}

        <SpaceControl
          className="mt15"
          label={__("Padding:", "business-card-block")}
          value={padding}
          onChange={(val) => setAttributes({ padding: val })}
        />

        <ProSlot name="cardStyle" {...slotProps} />

        <PremiumNote>
          {__("Border and shadow settings are available in the Premium version.", "business-card-block")}
        </PremiumNote>

        {theme === "theme3" && (
          <PremiumNote>
            {__("Social icon size and colour are available in the Premium version.", "business-card-block")}
          </PremiumNote>
        )}

        {businessCard?.isDownloadBtn && (
          <PremiumNote>
            {__("Download button styling - position, typography, colours, border, radius and padding - is available in the Premium version.", "business-card-block")}
          </PremiumNote>
        )}
      </PanelBody>

      <PanelBody
        className="bPlPanelBody"
        title={__("Header", "business-card-block")}
        initialOpen={false}
      >
        <PanelRow>
          <Label className="">{__("Align:", "business-card-block")}</Label>
          <BtnGroup
            value={headerAlign}
            onChange={(val) => setAttributes({ headerAlign: val })}
            options={aligns}
            isIcon={true}
          />
        </PanelRow>

        <SpaceControl
          className="mt15"
          label={__("Margin:", "business-card-block")}
          value={headerMargin}
          onChange={(val) => setAttributes({ headerMargin: val })}
        />

        <ProSlot name="headerStyle" {...slotProps} />

        <ProSlot name="nameTypography" {...slotProps} />
        <ColorControl
          label={__("Name Color:", "business-card-block")}
          value={nameColor}
          onChange={(val) => setAttributes({ nameColor: val })}
        />

        <ProSlot name="titleTypography" {...slotProps} />
        <ColorControl
          label={__("Title Color:", "business-card-block")}
          value={titleColor}
          onChange={(val) => setAttributes({ titleColor: val })}
        />

        {theme === "theme3" && (
          <>
            <ProSlot name="taglineTypography" {...slotProps} />
            <ColorControl
              label={__("Tagline Color:", "business-card-block")}
              value={tagline.color}
              onChange={(v) =>
                setAttributes({
                  businessCardStyles: updateData(
                    businessCardStyles,
                    v,
                    "tagline",
                    "color"
                  ),
                })
              }
            />

            <ProSlot name="companyTypography" {...slotProps} />
            <ColorControl
              label={__("Company Color:", "business-card-block")}
              value={company.color}
              onChange={(v) =>
                setAttributes({
                  businessCardStyles: updateData(
                    businessCardStyles,
                    v,
                    "company",
                    "color"
                  ),
                })
              }
            />
          </>
        )}

        <ProSlot name="headerExtras" {...slotProps} />

        <>
          <ToggleControl
            className="mt15"
            label={__("Show Separator", "business-card-block")}
            checked={isHeaderSep}
            onChange={(val) => setAttributes({ isHeaderSep: val })}
          />
          {isHeaderSep && (
            <SeparatorControl
              className="mt15"
              value={headerSep}
              onChange={(val) => setAttributes({ headerSep: val })}
            />
          )}
        </>

        <PremiumNote>
          {__("Name, title, tagline and company typography are available in the Premium version.", "business-card-block")}
        </PremiumNote>
      </PanelBody>

      <PanelBody
        className="bPlPanelBody"
        title={__("Contact", "business-card-block")}
        initialOpen={false}
      >
        <UnitControl
          label={__("Icon Size:", "business-card-block")}
          labelPosition="left"
          value={contactIconSize}
          onChange={(v) =>
            setAttributes({
              businessCardStyles: updateData(
                businessCardStyles,
                v,
                "contactIconSize"
              ),
            })
          }
          units={[pxUnit(), perUnit(), emUnit(), remUnit()]}
        />
        {theme === "default" || theme === "theme1" || theme === "theme2" ? (
          <ColorsControl
            label={__("Icon Colors", "business-card-block")}
            value={contactIconColors}
            onChange={(val) => setAttributes({ contactIconColors: val })}
          />
        ) : (
          <ColorControl
            label={__("Icon Color", "business-card-block")}
            value={contactIconColors?.color}
            onChange={(v) =>
              setAttributes({
                contactIconColors: updateData(contactIconColors, v, "color"),
              })
            }
          />
        )}

        <ProSlot name="contactTypography" {...slotProps} />

        <ColorControl
          label={__("Text Color:", "business-card-block")}
          value={contactTextColor}
          onChange={(val) => setAttributes({ contactTextColor: val })}
        />

        <PremiumNote>
          {__("Contact text typography is available in the Premium version.", "business-card-block")}
        </PremiumNote>
      </PanelBody>

      {theme === "theme3" && (
        <PremiumOnlyPanel slot="socialIcons" {...slotProps} />
      )}

      {businessCard?.isDownloadBtn && (
        <PremiumOnlyPanel slot="downloadButton" {...slotProps} />
      )}

      <PanelBody
        className="bPlPanelBody"
        title={__("Image Styles", "business-card-block")}
        initialOpen={false}
      >


        <SelectControl
          label={__("Identity Layout", "business-card-block")}
          value={brandingLayout || "overlap"}
          options={[
            { label: __("Overlap (Fancy)", "business-card-block"), value: "overlap" },
            { label: __("Stack (Classic)", "business-card-block"), value: "stack" },
          ]}
          onChange={(val) => setAttributes({ brandingLayout: val })}
        />

        <div className="mt15"></div>

        <TabPanel
          className="bPlTabPanel"
          activeClass="is-active"
          tabs={[
            {
              name: "avatar",
              title: __("Avatar", "business-card-block"),
              className: "avatar-tab",
            },
            {
              name: "logo",
              title: __("Logo", "business-card-block"),
              className: "logo-tab",
            },
          ]}
        >
          {(tab) => (
            <div className="mt15">
              {tab.name === "avatar" && (
                <>
                  <RangeControl
                    label={__("Size (px)", "business-card-block")}
                    value={avatar?.size || 80}
                    onChange={(val) => setAttributes({ avatar: { ...avatar, size: val } })}
                    min={40}
                    max={200}
                  />
                  <SelectControl
                    className='mt10'
                    label={__("Mask Shape", "business-card-block")}
                    value={avatar?.mask || IMAGE_FEATURES.DEFAULTS.MASK}
                    options={Object.entries(IMAGE_FEATURES.MASK_SHAPES).map(([key, value]) => ({ label: key.charAt(0) + key.slice(1).toLowerCase(), value }))}
                    onChange={(val) => setAttributes({ avatar: { ...avatar, mask: val } })}
                  />
                  <SelectControl
                    className='mt10'
                    label={__("Shadow", "business-card-block")}
                    value={avatar?.shadow || IMAGE_FEATURES.DEFAULTS.SHADOW}
                    options={[
                      { label: __("None", "business-card-block"), value: "none" },
                      { label: __("Soft", "business-card-block"), value: "soft" },
                      { label: __("Floating", "business-card-block"), value: "floating" },
                      { label: __("Neon", "business-card-block"), value: "neon" },
                    ]}
                    onChange={(val) => setAttributes({ avatar: { ...avatar, shadow: val } })}
                  />
                  <SelectControl
                    className='mt10'
                    label={__("Hover Effect", "business-card-block")}
                    value={avatar?.hoverEffect || IMAGE_FEATURES.DEFAULTS.HOVER_EFFECT}
                    options={[
                      { label: __("None", "business-card-block"), value: "none" },
                      { label: __("Zoom", "business-card-block"), value: "zoom" },
                    ]}
                    onChange={(val) => setAttributes({ avatar: { ...avatar, hoverEffect: val } })}
                  />
                </>
              )}

              {tab.name === "logo" && (
                <>

                  <RangeControl
                    className='mt10'
                    label={__("Size (px)", "business-card-block")}
                    value={logo?.size || 40}
                    onChange={(val) => setAttributes({ logo: { ...logo, size: val } })}
                    min={20}
                    max={150}
                  />
                  <SelectControl
                    className='mt10'
                    label={__("Mask Shape", "business-card-block")}
                    value={logo?.mask || "none"}
                    options={[
                      { label: __("None", "business-card-block"), value: "none" },
                      ...Object.entries(IMAGE_FEATURES.MASK_SHAPES).map(([key, value]) => ({ label: key.charAt(0) + key.slice(1).toLowerCase(), value }))
                    ]}
                    onChange={(val) => setAttributes({ logo: { ...logo, mask: val } })}
                  />
                  <SelectControl
                    className='mt10'
                    label={__("Shadow", "business-card-block")}
                    value={logo?.shadow || "none"}
                    options={[
                      { label: __("None", "business-card-block"), value: "none" },
                      { label: __("Soft", "business-card-block"), value: "soft" },
                      { label: __("Floating", "business-card-block"), value: "floating" },
                      { label: __("Neon", "business-card-block"), value: "neon" },
                    ]}
                    onChange={(val) => setAttributes({ logo: { ...logo, shadow: val } })}
                  />
                  <SelectControl
                    className='mt10'
                    label={__("Hover Effect", "business-card-block")}
                    value={logo?.hoverEffect || "none"}
                    options={[
                      { label: __("None", "business-card-block"), value: "none" },
                      { label: __("Zoom", "business-card-block"), value: "zoom" },
                    ]}
                    onChange={(val) => setAttributes({ logo: { ...logo, hoverEffect: val } })}
                  />

                  <ToggleControl
                    className='mt20'
                    label={__("Monochrome Mode", "business-card-block")}
                    checked={logo?.monochrome}
                    onChange={(val) => setAttributes({ logo: { ...logo, monochrome: val } })}
                  />
                </>
              )}
            </div>
          )}
        </TabPanel>
      </PanelBody>
    </>
  );
};

export default Style;
