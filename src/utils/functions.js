import { produce } from "immer";
import { applyFilters } from "@wordpress/hooks";

/**
 * Switch a card to another design, along with that design's preset look.
 *
 * The presets of the designs this plugin draws are below. Business Card
 * Block Pro, a separate download, applies those of its own designs through
 * the `businessCardBlock.design.applyPreset` filter, which returns true once it has.
 */
export const themeSwitch = (theme = "", attributes) =>
  produce(attributes, (draft) => {
    draft["theme"] = theme;

    if (applyFilters("businessCardBlock.design.applyPreset", false, draft, theme)) {
      return;
    }

    switch (theme) {
      // THEME 1
      case "theme1":
        draft["background"] = {
          color: "#0000",
        };
        draft["border"] = {};
        draft["shadow"] = {
          blur: "10px",
          color: "#4527a480",
        };
        draft["width"] = "650px";
        draft["businessCard"]["height"] = "0px";

        draft["padding"] = {
          vertical: "80px",
          horizontal: "30px",
        };
        draft["headerAlign"] = "start";
        draft["headerMargin"] = { side: 4 };
        draft["isHeaderSep"] = true;
        draft["headerSep"] = {
          height: "2px",
          style: "solid",
          width: "50%",
          color: "#828282",
        };
        draft["nameTypo"] = {
          fontSize: {
            desktop: 30,
            tablet: 26,
            mobile: 22,
          },
          fontWeight: 700,
          textTransform: "uppercase",
        };
        draft["nameColor"] = "#4527a4";

        draft["titleTypo"] = {
          fontSize: {
            desktop: 18,
            tablet: 17,
            mobile: 16,
          },
          fontWeight: 500,
        };
        draft["contactIconColors"] = {
          color: "#fff",
          bg: "#4527a4",
        };
        draft["contactTextTypo"] = {
          fontSize: {
            desktop: 15,
            tablet: 15,
            mobile: 15,
          },
        };
        draft["contactTextColor"] = "#828282";
        draft["businessCardStyles"]["contactIconSize"] = "18px";
        draft["businessCard"]["isDownloadBtn"] = false;

        break;

      // THEME 2
      case "theme2":
        draft["background"] = {
          color: "#0000",
        };
        draft["border"] = {};
        draft["shadow"] = {
          blur: "10px",
          color: "#4527a480",
        };
        draft["width"] = "650px";
        draft["businessCard"]["height"] = "0px";

        draft["padding"] = {
          vertical: "80px",
          horizontal: "30px",
        };
        draft["headerAlign"] = "end";
        draft["headerMargin"] = { side: 4 };
        draft["isHeaderSep"] = true;
        draft["headerSep"] = {
          height: "2px",
          style: "solid",
          width: "50%",
          color: "#828282",
        };
        draft["nameTypo"] = {
          fontSize: {
            desktop: 30,
            tablet: 26,
            mobile: 22,
          },
          fontWeight: 700,
          textTransform: "uppercase",
        };
        draft["nameColor"] = "#4527a4";
        draft["titleTypo"] = {
          fontSize: {
            desktop: 18,
            tablet: 17,
            mobile: 16,
          },
          fontWeight: 500,
        };
        draft["titleColor"] = "#828282";
        draft["contactIconColors"] = {
          color: "#fff",
          bg: "#4527a4",
        };
        draft["contactTextTypo"] = {
          fontSize: {
            desktop: 15,
            tablet: 15,
            mobile: 15,
          },
        };
        draft["contactTextColor"] = "#828282";
        draft["businessCardStyles"]["contactIconSize"] = "18px";
        draft["businessCard"]["isDownloadBtn"] = false;

        break;
      // THEME 3
      case "theme3":
        draft["background"] = {
          color: "#3b82f6",
        };
        draft["border"] = {
          radius: "16px",
        };
        draft["shadow"] = {
          blur: "25px",
          color: "#00000033",
          hOffset: "0px",
          isInset: false,
          spreed: "",
          vOffset: "10px",
        };
        draft["width"] = "400px";
        draft["businessCard"]["height"] = "240px";

        draft["padding"] = {
          vertical: "0px",
          horizontal: "0px",
        };
        draft["headerAlign"] = "start";
        draft["headerMargin"] = { side: 4 };
        draft["isHeaderSep"] = false;
        draft["headerSep"] = {
          height: "2px",
          style: "solid",
          width: "50%",
          color: "#828282",
        };
        draft["nameTypo"] = {
          fontSize: {
            desktop: 22,
            tablet: 22,
            mobile: 22,
          },
          fontWeight: 700,
          textTransform: "",
        };
        draft["nameColor"] = "#fff";
        draft["titleTypo"] = {
          fontSize: {
            desktop: 13,
            tablet: 13,
            mobile: 13,
          },
          fontWeight: 400,
        };
        draft["titleColor"] = "#fff";
        draft["contactIconColors"] = {
          color: "#fff",
          bg: "",
        };
        draft["contactTextTypo"] = {
          fontSize: {
            desktop: 11,
            tablet: 11,
            mobile: 11,
          },
        };
        draft["contactTextColor"] = "#fff";
        draft["businessCardStyles"]["sidebarBg"] = {
          color: "#1e40af",
        };
        draft["businessCardStyles"]["socialIconSize"] = "12px";
        draft["businessCardStyles"]["contactIconSize"] = "11px";
        draft["businessCardStyles"]["tagline"] = {
          typo: {
            fontSize: {
              desktop: "0.75rem",
              tablet: "",
              mobile: "",
            },
            fontStyle: "italic",
          },
          color: "#fff",
        };
        draft["businessCard"]["isDownloadBtn"] = true;

        draft["businessCardStyles"]["company"] = {
          typo: {
            fontSize: {
              desktop: "0.75rem",
              tablet: "",
              mobile: "",
            },
            fontWeight: 600,
          },
          color: "#fff",
        };

        break;
      // MINIMAL QR
      case "minimal_qr":
        draft["background"] = { color: "#ffffff" };
        draft["border"] = { radius: "16px" };
        draft["shadow"] = {
          blur: "24px",
          color: "#0000001f",
          hOffset: "0px",
          isInset: false,
          spreed: "",
          vOffset: "8px",
        };
        draft["width"] = "340px";
        draft["businessCard"]["height"] = "0px";
        draft["padding"] = { vertical: "28px", horizontal: "24px" };
        draft["alignment"] = "center";
        draft["headerAlign"] = "center";
        draft["headerMargin"] = { side: 4, bottom: "0px" };
        draft["isHeaderSep"] = false;
        draft["headerSep"] = {
          width: "40px",
          height: "2px",
          style: "solid",
          color: "#e5e7eb",
        };
        draft["nameTypo"] = {
          fontSize: { desktop: 22, tablet: 21, mobile: 20 },
          fontWeight: 700,
          textTransform: "",
        };
        draft["nameColor"] = "#111827";
        draft["titleTypo"] = {
          fontSize: { desktop: 14, tablet: 14, mobile: 13 },
          fontWeight: 500,
        };
        draft["titleColor"] = "#6b7280";
        draft["contactIconColors"] = { color: "#111827", bg: "" };
        draft["contactTextTypo"] = {
          fontSize: { desktop: 13, tablet: 13, mobile: 13 },
        };
        draft["contactTextColor"] = "#374151";
        draft["businessCardStyles"]["contactIconSize"] = "13px";
        draft["businessCardStyles"]["company"] = {
          typo: {
            fontSize: { desktop: 12, tablet: 12, mobile: 12 },
            fontWeight: 600,
          },
          color: "#6b7280",
        };

        // The layout is built around the code, so switching to it turns the
        // QR on rather than leaving an empty card.
        draft["qr"] = {
          ...(draft["qr"] || {}),
          enable: true,
          source: draft["qr"]?.source || "vcard",
          size: draft["qr"]?.size || 160,
          ecc: draft["qr"]?.ecc || "M",
          dark: draft["qr"]?.dark || "#111827",
          light: draft["qr"]?.light || "#ffffff",
        };
        draft["businessCard"]["isDownloadBtn"] = true;

        break;

      // DEFAULT
      default:
        draft["background"] = {
          color: "#0000",
        };
        draft["border"] = {};
        draft["shadow"] = {
          blur: "10px",
          color: "#4527a480",
        };
        draft["width"] = "600px";
        draft["businessCard"]["height"] = "0px";

        draft["padding"] = {
          vertical: "30px",
          horizontal: "25px",
        };
        draft["headerAlign"] = "start";
        draft["headerMargin"] = { side: 4, bottom: "30px" };
        draft["isHeaderSep"] = true;
        draft["headerSep"] = {
          width: "20%",
          height: "2px",
          style: "solid",
          color: "#828282",
        };
        draft["nameTypo"] = {
          fontSize: {
            desktop: 30,
            tablet: 26,
            mobile: 22,
          },
          fontWeight: 700,
          textTransform: "uppercase",
        };
        draft["nameColor"] = "#4527a4";
        draft["titleTypo"] = {
          fontSize: {
            desktop: 18,
            tablet: 17,
            mobile: 16,
          },
          fontWeight: 500,
        };
        draft["titleColor"] = "#828282";
        draft["contactIconColors"] = {
          color: "#fff",
          bg: "#4527a4",
        };

        draft["contactTextColor"] = "#828282";
        draft["businessCardStyles"]["contactIconSize"] = "18px";
        draft["businessCard"]["isDownloadBtn"] = false;

        break;
    }
  });
