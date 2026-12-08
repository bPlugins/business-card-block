import React, { useState } from "react";
import { Button, Popover } from "@wordpress/components";
import "./style.scss";

/**
 * Theme switcher shown in the block toolbar.
 */
const BlockPreview = ({ options, value, onChange }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  const handleButtonClick = (theme) => onChange(theme.value);

  const handleMouseInteraction = (idx, isEnter) => {
    setActiveIndex(isEnter ? idx : null);
  };

  return (
    <div className="bPlBlockPreviewWrapper">
      {options?.map((theme, idx) => {
        return (
          <div key={idx}>
            <div>
              <Button
                className={`bPl-previewBtn ${value === theme.value ? "bPl-activeBtn" : ""}`}
                onClick={() => handleButtonClick(theme)}
              >
                <span className="bplOpacity75">{theme.label}</span>
              </Button>
            </div>
            {activeIndex === idx && (
              <Popover
                style={{ cursor: "pointer" }}
                onClick={() => handleButtonClick(theme)}
              >
                <div
                  onMouseEnter={() => handleMouseInteraction(idx, true)}
                  onMouseLeave={() => handleMouseInteraction(idx, false)}
                  style={{ height: theme.height, width: theme.width }}
                >
                  <img
                    src={theme.img}
                    alt=""
                    style={{
                      minHeight: "100%",
                      width: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </Popover>
            )}
          </div>
        );
      })}
    </div>
  );
};
export default BlockPreview;
