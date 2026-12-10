import { useState } from "react";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { __ } from "@wordpress/i18n";

import Demos from "../../../../bpl-tools/Admin/Demos";
// The Base versions take the plan data from this plugin (productInfo) and
// make no request, so these screens contact no other site.
import PricingBase from "../../../../bpl-tools/Admin/Pricing/Base";
import FeatureCompareBase from "../../../../bpl-tools/Admin/FeatureCompare/Base";
import Blocks from "../../../../bpl-tools/Admin/Blocks";

import Layout from "./Layout";
import Welcome from "./Welcome";
import { demoInfo, pricingInfo, productInfo, proRoutes } from "../utils/data";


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
    formData.append("action", "business_card_block_disabled_blocks");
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

          {/* Links only: each demo opens on bblockswp.com in a new tab, so this screen loads nothing remote. */}
          <Route path="demos" element={<Demos demoInfo={demoInfo} {...appProps} />} />

          {!isPremium && (
            <Route
              path="pricing"
              element={<PricingBase pricingInfo={pricingInfo(appProps)} options={{}} product={productInfo()} {...appProps} />}
            />
          )}

          {!isPremium && (
            <Route
              path="feature-comparison"
              element={
                <FeatureCompareBase
                  plans={["free", "pro"]}
                  product={productInfo()}
                  {...appProps}
                  hero={{ description: __("See what the Pro version adds to Business Card Block.", "business-card-block") }}
                  ctaBanner={{ title: __("Want the Pro features?", "business-card-block") }}
                />
              }
            />
          )}

          {extraRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}

          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Route>
      </Routes>
    </Router>
  );
};
export default App;
