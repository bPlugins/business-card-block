/**
 * One row on the Blocks screen: the block's icon, name, links and its on/off
 * switch.
 *
 * Used in place of bpl-tools' Admin/Blocks/Block.js (webpack.config.js swaps
 * it in), which also draws a "Pro" badge and a locked switch for blocks marked
 * isPremium. This plugin lists no such block, and bPlugins plugins are not
 * allowed to change bpl-tools, so this copy leaves that code out. Same props
 * as bpl-tools' Block; isPremium is accepted and ignored.
 */

import { __ } from "@wordpress/i18n";

// Through the "bpl-tools" alias (webpack.config.js): this file stands in for a
// module inside bpl-tools, so webpack resolves its imports from there.
import { demoIcon, docsIcon } from "bpl-tools/utils/icons";

const Block = ({ block, disableBlockName, handleCheckboxChange, isSaving, isLinks = true }) => {
  const { name, title, icon, demo, docs, badge = "", required = false } = block;
  const enabled = !disableBlockName.includes(name);
  const isRequired = true === required;

  return (
    <div className={`block ${!enabled ? "disabled" : ""}`}>
      <div className="icon">{icon}</div>

      <div className="name">
        <p className="blockTitle">{title}</p>
      </div>

      {isLinks && (
        <>
          {demo && (
            <a className="actionBtn" href={demo} target="_blank" rel="noopener noreferrer">
              {demoIcon}
            </a>
          )}

          {docs && (
            <a className="actionBtn" href={docs} target="_blank" rel="noopener noreferrer">
              {docsIcon}
            </a>
          )}
        </>
      )}

      {badge && <p className="blockBadge">{badge}</p>}

      {isRequired && <p className="blockBadge blockRequiredBadge">{__("Required", "business-card-block")}</p>}

      <label className="toggleSwitch">
        <input
          type="checkbox"
          checked={enabled}
          {...(isRequired ? {} : { onChange: (e) => handleCheckboxChange(name, e.target.checked) })}
          disabled={isSaving || isRequired}
        />
        <span className="slider"></span>
      </label>
    </div>
  );
};

export default Block;
