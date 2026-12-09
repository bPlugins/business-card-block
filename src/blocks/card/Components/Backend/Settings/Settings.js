import { __ } from "@wordpress/i18n";
import {
  BlockControls,
  InspectorControls,
  AlignmentToolbar,
} from "@wordpress/block-editor";

import { TabPanel } from "@wordpress/components";

import { generalStyleTabs, getOptions } from "../../../../../utils/options";
import General from "./General/General";
import Style from "./Style/Style";


import { tabController } from "../../../../../../../bpl-tools/utils/functions";
import { ProCard } from "../../../../../utils/premiumUI";
import { themeSwitch } from "../../../../../utils/functions";
import BlockPreview from "../../../../../utils/BlockPreview/BlockPreview";

const Settings = ({
  attributes,
  setAttributes,
  socialActiveIndex,
  setSocialActiveIndex,
  activeIndex,
  setActiveIndex,
  device,
  clientId,
}) => {
  const { theme, alignment, headerAlign } = attributes;


  return (
    <>
      <InspectorControls>
        <TabPanel
          className="bPlTabPanel"
          activeClass="activeTab"
          tabs={generalStyleTabs}
          onSelect={() => tabController()}
        >
          {(tab) => (
            <>
              {"general" === tab.name && (
                <General
                  {...{
                    attributes,
                    setAttributes,
                    device,
                    activeIndex,
                    setActiveIndex,
                    socialActiveIndex,
                    setSocialActiveIndex,
                    clientId,
                  }}
                />
              )}

              {"style" === tab.name && (
                <Style
                  {...{
                    attributes,
                    setAttributes,
                    device,
                    activeIndex,
                    setActiveIndex,

                    clientId,
                  }}
                />
              )}
            </>
          )}
        </TabPanel>

        <ProCard
          pro={{
            badge: __("Recommended", "business-card-block"),
            title: __("Business Card Block Pro", "business-card-block"),
            description: __("More designs and settings are available in the Pro version.", "business-card-block"),
            button: __("See Pro plans", "business-card-block"),
          }}
          support={{
            title: __("Need help?", "business-card-block"),
            description: __("If something is not working, contact us and we will help.", "business-card-block"),
            button: __("Get Support", "business-card-block"),
          }}
        />
      </InspectorControls>

      <BlockControls>
        <AlignmentToolbar
          value={alignment}
          onChange={(val) => setAttributes({ alignment: val })}
          describedBy={__("Business Card Alignment", "business-card-block")}
          alignmentControls={[
            {
              title: __("Business Card in left", "business-card-block"),
              align: "left",
              icon: "align-left",
            },
            {
              title: __("Business Card in center", "business-card-block"),
              align: "center",
              icon: "align-center",
            },
            {
              title: __("Business Card in right", "business-card-block"),
              align: "right",
              icon: "align-right",
            },
          ]}
        />

        <AlignmentToolbar
          value={headerAlign}
          onChange={(val) => setAttributes({ headerAlign: val })}
          describedBy={__("Header Text Align", "business-card-block")}
        />
        <BlockPreview
          options={getOptions("previews")}
          value={theme}
          onChange={(val) => {
            setAttributes(themeSwitch(val, attributes));
          }}
        />
      </BlockControls>
    </>
  );
};
export default Settings;
