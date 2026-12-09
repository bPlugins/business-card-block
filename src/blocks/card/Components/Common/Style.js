import { applyFilters } from "@wordpress/hooks";

import { escapeHTML } from "../../../../../../bpl-tools/utils/common";
import {
	getBackgroundCSS,
	getBorderCSS,
	getBoxCSS,
	getColorsCSS,
	getSeparatorCSS,
	getShadowCSS,
	getSpaceCSS,
	getTypoCSS,
} from "../../../../../../bpl-tools/utils/getCSS";

import { prefix } from "../../../../utils/data";
import { qrStyleCSS } from "../../../../utils/qrStyle";
import { qrModeCSS } from "../../../../utils/qrModeStyle";
import { applyGoogleFonts } from "../../../../utils/googleFonts";

// Before any card CSS is built, in the editor and on the front end.
applyGoogleFonts();

const tools = { getBackgroundCSS, getBorderCSS, getShadowCSS, getSpaceCSS, getTypoCSS };

/**
 * CSS Business Card Block Pro, a separate download, adds at this point: the
 * rules for its own designs. Nothing here otherwise.
 *
 * @param {string} slot    Slot name.
 * @param {Object} context Selectors and attributes of the card being drawn.
 * @return {string} CSS.
 */
const cssSlot = (slot, context) => {
	const css = applyFilters(`bcb.design.css.${slot}`, "", { ...context, tools });

	return "string" === typeof css ? css : "";
};

const Style = ({ attributes, id }) => {
	const {
		alignment,
		width,
		background,
		padding,
		border,
		shadow,
		headerAlign,
		headerMargin,
		nameTypo,
		nameColor,
		titleTypo,
		titleColor,
		headerSep,
		contactIconColors,
		contactTextTypo,
		contactTextColor,
		businessCardStyles,
		businessCard,
    animations,
	} = attributes;
	const {
		tagline,
		company,
		sidebarBg,
		socialIconColor,
		contactIconSize,
		socialIconSize,
		downloadBtn,
	} = businessCardStyles;

	const mainSl = `#${id}`;
	const businessCardSl = `${mainSl} .${prefix}`;
	const headerSl = `${businessCardSl} .header`;
	const contactsSl = `${businessCardSl} .contacts`;
	const sidebarSl = `${businessCardSl} .card-sidebar`;

	return (
		<style
			dangerouslySetInnerHTML={{
				__html: escapeHTML(`
		${getTypoCSS("", nameTypo)?.googleFontLink}
		${getTypoCSS("", titleTypo)?.googleFontLink}
		${getTypoCSS("", tagline?.typo)?.googleFontLink}
		${getTypoCSS("", company?.typo)?.googleFontLink}
		${getTypoCSS("", contactTextTypo)?.googleFontLink}
		${getTypoCSS("", downloadBtn?.typo)?.googleFontLink}
		${cssSlot("fonts", { attributes })}


		${getTypoCSS(`${headerSl} .name`, nameTypo)?.styles}
		${getTypoCSS(`${headerSl} .title`, titleTypo)?.styles}
		${getTypoCSS(`${headerSl} .tagline`, tagline?.typo)?.styles}
		${getTypoCSS(`${businessCardSl} .company`, company?.typo)?.styles}
		${getTypoCSS(`${contactsSl} .text`, contactTextTypo)?.styles}
		${getTypoCSS(`${mainSl} .bcb-download-btn`, downloadBtn?.typo)?.styles}

		${mainSl}{
			text-align: ${alignment};
            --bcb-anim-duration: ${animations?.duration || 0.8}s;
            --bcb-anim-delay: ${animations?.delay || 0.15}s;
            --bcb-anim-stagger: ${animations?.stagger || 0.08}s;
            --bcb-anim-easing: ${animations?.easing || 'cubic-bezier(0.22, 1, 0.36, 1)'};
            --bcb-anim-intensity: ${animations?.intensity || 1};
            --bcb-anim-name: bcbBranding${(animations?.type || 'reveal').charAt(0).toUpperCase() + (animations?.type || 'reveal').slice(1)};
		}

        ${!animations?.enable ? `
          ${mainSl} .name, ${mainSl} .title, ${mainSl} .tagline, ${mainSl} .company, ${mainSl} .separator, ${mainSl} .bcb-vcard-btn,
          ${mainSl} .contact, ${mainSl} .social-icon, ${mainSl} .bcb-header-images {
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
            filter: none !important;
          }
        ` : ""}
		${mainSl} .bcb-btn-container{
			margin-top: 10px;

		    text-align: ${downloadBtn?.position};
		}
		${mainSl} .bcb-download-btn{

			${getColorsCSS(downloadBtn?.colors)}
			${getBorderCSS(downloadBtn?.border)}
			padding:${getBoxCSS(downloadBtn?.padding)};
    		cursor: pointer;
		}

		${businessCardSl}{
			width: ${["0px", "0%", "0em", "0rem"].includes(width) ? "auto" : width};
			min-height: ${["0px", "0%", "0em", "0rem"].includes(businessCard?.height)
						? "auto"
						: businessCard?.height
					};
			${getBackgroundCSS(background)}
			padding: ${getSpaceCSS(padding)};
			${getBorderCSS(border)}
			box-shadow: ${getShadowCSS(shadow)};
		}
		${sidebarSl}{
			${getBackgroundCSS(sidebarBg)}
		}

		${headerSl}{
			display: flex;
			flex-direction: column;
			align-items: ${headerAlign === 'start' ? 'flex-start' : (headerAlign === 'end' ? 'flex-end' : 'center')};
			margin: ${getSpaceCSS(headerMargin)};
		}
		${headerSl} .bcb-header-images {
			display: flex;
			flex-direction: column;
			align-items: ${headerAlign === 'start' ? 'flex-start' : (headerAlign === 'end' ? 'flex-end' : 'center')};
			gap: 12px;
			
		}
		${headerSl} .bcb-header-text {
			display: grid;
			justify-items: ${headerAlign};
			width: 100%;
		}
		${headerSl} .name{
			color: ${nameColor};
		}
		${headerSl} .title{
			color: ${titleColor};
		}
		${headerSl} .tagline{
			color: ${tagline?.color};
		}
		${businessCardSl} .company{
			color: ${company?.color};
		}
		${headerSl} .separator{
			${getSeparatorCSS(headerSep)}
		}
		${contactsSl} .icon{
			${getColorsCSS(contactIconColors)}
			font-size:${contactIconSize};
			
		}
		${contactsSl} .icon svg{
			width:${contactIconSize};
			height:${contactIconSize};
			fill:${contactIconColors.color};
			
		}
		${contactsSl} .text{
			color: ${contactTextColor};
		}
		${sidebarSl} .icon svg{
			fill: ${socialIconColor};
			width:${socialIconSize};
			height:${socialIconSize};

		}
		${cssSlot("theme", { attributes, mainSl, businessCardSl, headerSl, contactsSl, sidebarSl })}
		${qrStyleCSS(attributes, mainSl)}
		${qrModeCSS(attributes, mainSl)}
		`).replace(/\s+/g, " "),
			}}
		/>
	);
};
export default Style;
