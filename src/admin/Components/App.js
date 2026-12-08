import { useState } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { __ } from "@wordpress/i18n";

import Demos from "../../../../bpl-tools/Admin/Demos";
import Pricing from "../../../../bpl-tools/Admin/Pricing";
import FeatureCompare from "../../../../bpl-tools/Admin/FeatureCompare";
import OurPlugins from "../../../../bpl-tools/Admin/OurPlugins";
import Blocks from "../../../../bpl-tools/Admin/Blocks";

import Layout from "./Layout";
import Welcome from "./Welcome";
import RemoteConsent from "./RemoteConsent";
import { demoInfo, pricingInfo, proRoutes } from "../utils/data";

const BPLUGINS_PRIVACY = "https://bplugins.com/privacy-policy/";

const App = (props) => {
  const {
    isPremium,
    disabledBlocks: initialDisabledBlocks,
    disabledBlocksNonce,
    adminUrl,
  } = props;

  const [disabledBlocks, setDisabledBlocks] = useState(
    initialDisabledBlocks || [],
  );
  const [status, setStatus] = useState("");

  // Persist the enabled/disabled set to the bcbDisabledBlocks option via AJAX.
  const handleBlocksChange = (updatedBlocks) => {
    setDisabledBlocks(updatedBlocks);
    setStatus("loading");

    const formData = new FormData();
    formData.append("action", "bcb_disabled_blocks");
    formData.append("_wpnonce", disabledBlocksNonce);
    formData.append("data", JSON.stringify(updatedBlocks));

    fetch(`${adminUrl}admin-ajax.php`, {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => setStatus(data?.success ? "success" : "error"))
      .catch(() => setStatus("error"));
  };

  const appProps = {
    ...props,
    disabledBlocks,
    status,
    onChange: handleBlocksChange,
  };

  // Screens added by Business Card Block Pro, if it is installed. None otherwise.
  const extraRoutes = proRoutes(appProps);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout {...appProps} extraRoutes={extraRoutes} />}>
          <Route index element={<Welcome {...appProps} />} />

          <Route path="welcome" element={<Welcome {...appProps} />} />

          <Route path="blocks" element={<Blocks {...appProps} />} />

          <Route
            path="demos"
            element={
              <RemoteConsent
                id="demos"
                title={__("Live demos", "business-card-block")}
                host="bblockswp.com"
                purpose={__(
                  "The demos are real business cards on a demo site run by bPlugins, shown here in a frame.",
                  "business-card-block"
                )}
                privacy={BPLUGINS_PRIVACY}
              >
                <Demos demoInfo={demoInfo} {...appProps} />
              </RemoteConsent>
            }
          />

          {!isPremium && (
            <Route
              path="pricing"
              element={
                <RemoteConsent
                  id="bplugins-api"
                  title={__("Pricing", "business-card-block")}
                  host="api.bplugins.com"
                  purpose={__(
                    "Current Pro prices and plans are fetched from bPlugins.",
                    "business-card-block"
                  )}
                  privacy={BPLUGINS_PRIVACY}
                >
                  <Pricing pricingInfo={pricingInfo(appProps)} options={{}} {...appProps} />
                </RemoteConsent>
              }
            />
          )}

          {!isPremium && (
            <Route
              path="feature-comparison"
              element={
                <RemoteConsent
                  id="bplugins-api"
                  title={__("Feature comparison", "business-card-block")}
                  host="api.bplugins.com"
                  purpose={__(
                    "The list of what is in each plan is fetched from bPlugins.",
                    "business-card-block"
                  )}
                  privacy={BPLUGINS_PRIVACY}
                >
                  <FeatureCompare plans={["free", "pro"]} {...appProps} />
                </RemoteConsent>
              }
            />
          )}

          {extraRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}

          <Route
            path="our-plugins"
            element={
              <RemoteConsent
                id="wordpress-org-api"
                title={__("Our plugins", "business-card-block")}
                host="api.wordpress.org"
                purpose={__(
                  "The list of other bPlugins plugins, with their icons, is fetched from the WordPress.org plugin directory.",
                  "business-card-block"
                )}
                privacy="https://wordpress.org/about/privacy/"
              >
                <OurPlugins {...appProps} />
              </RemoteConsent>
            }
          />

          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Route>
      </Routes>
    </Router>
  );
};
export default App;
