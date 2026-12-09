import { useEffect, useState } from "react";
import { useBlockProps } from "@wordpress/block-editor";

import { updateData } from "../../../../../../bpl-tools/utils/functions";
import { withSelect } from "@wordpress/data";
import Settings from "./Settings/Settings";
import Style from "../Common/Style";
import { prefix } from "../../../../utils/data";
import Theme from "../Common/theme/theme";
// The editor variant of each design (the front-end script does without).
import "./theme/editorThemes";
import { BLOCK_VERSION } from "../../../../utils/constants";
import { withKnownTheme } from "../../../../utils/options";
import {
  CardPresentation,
  CardRuntimeProvider,
  DownloadButton,
  useEditorRuntime,
} from "../../../../utils/cardRuntime";


const Edit = (props) => {
  const { attributes, setAttributes, clientId, device } = props;

  const [activeIndex, setActiveIndex] = useState(0);
  const [socialActiveIndex, setSocialActiveIndex] = useState(0);

  // Migration logic (Silent Runtime Migration)
  useEffect(() => {
    if (!attributes.blockVersion || attributes.blockVersion !== BLOCK_VERSION) {
      const updatedAttributes = { ...attributes, blockVersion: BLOCK_VERSION };
      
      // Backward Compatibility: If any legacy image fields existed, migrate them here
      // Example: if (attributes.oldImage) updatedAttributes.avatar = { ...updatedAttributes.avatar, url: attributes.oldImage };
      
      setAttributes(updatedAttributes);
    }
  }, []);

  // QR, vCard and contact links all come from PHP so the editor preview and
  // the published card can never drift apart.
  const preview = useEditorRuntime(attributes);
  const runtime = { ...preview, isEditor: true };

  const { contacts } = attributes;

  // A design this install does not draw is previewed as Default, as it will
  // be published. The stored choice itself is left alone.
  const shown = withKnownTheme(attributes);

  const id = `${prefix}-${clientId}`;

  const updateContact = (index, val, ...props) => {
    setAttributes({ contacts: updateData(contacts, val, index, ...props) });

    setActiveIndex(index);
  };

  return (
    <>
      <Settings
        clientId={clientId}
        device={device}
        attributes={attributes}
        setAttributes={setAttributes}
        socialActiveIndex={socialActiveIndex}
        setSocialActiveIndex={setSocialActiveIndex}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
      />
      <div {...useBlockProps({ className: "bcb-is-visible" })} id={id}>
        <Style device={device} attributes={shown} id={id} />

        <CardRuntimeProvider value={runtime}>
          <div>
            <CardPresentation attributes={shown}>
              <Theme
                device={device}
                isEditor={true}
                attributes={shown}
                id={id}
                socialActiveIndex={socialActiveIndex}
                setSocialActiveIndex={setSocialActiveIndex}
                setAttributes={setAttributes}
                activeIndex={activeIndex}
                setActiveIndex={setActiveIndex}
                updateContact={updateContact}
              />
            </CardPresentation>
            <DownloadButton attributes={shown} isEditor={true} />
          </div>
        </CardRuntimeProvider>
      </div>
    </>
  );
};
export default withSelect((select) => {
  const { getDeviceType } = select("core/editor");
  return {
    device: getDeviceType()?.toLowerCase(),
  };
})(Edit);
