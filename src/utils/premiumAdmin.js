/**
 * How the plugin's dashboard shows what the Pro version adds.
 *
 * The same in every bPlugins plugin with a Pro version. ProBanner is the Pro
 * panel on the Welcome screen, in the look of bpl-tools' Welcome/ProAds but
 * without its built-in wording: the plugin passes its own text, so every
 * string is in its own text domain and says what Pro adds rather than what it
 * "unlocks" (WordPress.org guideline 9).
 */

import Button from "../../../bpl-tools/Components/Button/Button";
import { checkIcon } from "../../../bpl-tools/Admin/utils/icons";
import "../../../bpl-tools/Admin/Welcome/ProAds/style.scss";

/**
 * The Pro panel on the Welcome screen, for free users.
 *
 * @param {Object}   props
 * @param {string}   props.title       Heading.
 * @param {string}   props.buttonLabel Label of the button to the Pricing tab.
 * @param {string}   props.imageAlt    Alternative text of the Pro screenshot.
 * @param {string[]} props.proFeatures What Pro adds, one line each.
 * @param {Object}   props.media       {proThumbnail}
 */
export const ProBanner = ({ title, buttonLabel, imageAlt, proFeatures, media }) => {
  const { proThumbnail } = media || {};

  return (
    <div className="bPlDashboardWelcomeProAds bPlDashboardCard">
      <div className="content">
        <h3>{title}</h3>

        {proFeatures?.length > 0 && (
          <ul>
            {proFeatures.map((feature, i) => (
              <li key={i}>
                <span>{checkIcon}</span>
                {feature}
              </li>
            ))}
          </ul>
        )}

        <Button href="#pricing">{buttonLabel}</Button>
      </div>

      {proThumbnail && (
        <figure>
          <img src={proThumbnail} alt={imageAlt} />
        </figure>
      )}
    </div>
  );
};
