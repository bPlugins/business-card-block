import { __ } from "@wordpress/i18n";
import { SelectControl, TextControl } from "@wordpress/components";

import { IconLibrary } from "../../../../../../../../bpl-tools/Components";
import { updateData } from "../../../../../../../../bpl-tools/utils/functions";
import {
  contactTypeOptions,
  contactTypeHelp,
  subtypeOptions,
} from "../../../../../../utils/options";

const ContactItemSettings = ({
  attributes,
  setAttributes,
  arrKey,
  index,
  setActiveIndex = false,
}) => {
  const items = attributes[arrKey];
  const { type, icon, text, subtype } = items[index];

  const updateContact = (val, ...props) => {
    setAttributes({ [arrKey]: updateData(items, val, index, ...props) });

    setActiveIndex && setActiveIndex(index);
  };

  /**
   * Switching type swaps in that type's glyph, unless the user already picked
   * one of their own. The glyphs come from PHP so the editor, the Elementor
   * widget and the shortcode all show the same mark for the same type.
   */
  const onTypeChange = (val) => {
    const table = window.businessCardBlockContactTypes || {};
    const previous = table[type]?.icon;
    const next = table[val]?.icon;
    const isDefaultIcon = !icon?.svg || icon.svg === previous;

    if (next && isDefaultIcon) {
      setAttributes({
        [arrKey]: updateData(
          updateData(items, val, index, "type"),
          { svg: next },
          index,
          "icon"
        ),
      });
      setActiveIndex && setActiveIndex(index);
      return;
    }

    updateContact(val, "type");
  };

  return (
    <>
      <SelectControl
        label={__("Contact Type:", "business-card-block")}
        labelPosition="left"
        value={type || "address"}
        options={contactTypeOptions}
        onChange={onTypeChange}
      />

      <IconLibrary
        value={icon?.svg}
        className="mt10"
        label={__("Contact Icon:", "business-card-block")}
        onChange={(val) => updateContact({ svg: val }, "icon")}
      />

      <TextControl
        className="mt15"
        label={__("Text:", "business-card-block")}
        value={text}
        maxLength={255}
        help={contactTypeHelp[type] || undefined}
        onChange={(val) => updateContact(val, "text")}
      />

      {/* Only phone rows carry a subtype today, so the control appears only
          where the registry actually defines one. */}
      {subtypeOptions(type).length > 0 && (
        <SelectControl
          className="mt15"
          label={__("Number Type:", "business-card-block")}
          labelPosition="left"
          value={subtype || "cell"}
          options={subtypeOptions(type)}
          onChange={(val) => updateContact(val, "subtype")}
        />
      )}
    </>
  );
};
export default ContactItemSettings;
