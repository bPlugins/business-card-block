import { __ } from "@wordpress/i18n";
import { PanelBody, RangeControl, ToggleControl, SelectControl, TabPanel } from "@wordpress/components";
import { Badge } from '../../../../../../../../bpl-tools/Components';

const Animations = ({ attributes, setAttributes }) => {
  const { animations } = attributes;

  const updateAnimations = (key, value) => {
    setAttributes({
      animations: {
        ...animations,
        [key]: value,
      },
    });
  };




  return (
    <>
      <PanelBody
        className='bPlPanelBody'
        title={
          <>
            {__("Animations", "business-card-block")}
            <Badge color='#fff' background='#00B809' />
          </>
        }
        initialOpen={false}>
        <ToggleControl
          label={__("Enable Entrance Animations", "business-card-block")}
          checked={animations?.enable}
          onChange={(val) => updateAnimations("enable", val)}
        />
        {animations?.enable && (
          <div className="mt20">
            <TabPanel
              className="bPlTabPanel"
              activeClass="is-active"
              tabs={[
                {
                  name: "settings",
                  title: __("Settings", "business-card-block"),
                  className: "settings-tab",
                },
                {
                  name: "timing",
                  title: __("Timing", "business-card-block"),
                  className: "timing-tab",
                },
              ]}
            >
              {(tab) => (
                <div className="mt15">
                  {tab.name === "settings" && (
                    <>
                      <SelectControl
                        label={__("Animation Type", "business-card-block")}
                        value={animations?.type || 'reveal'}
                        options={[
                          { label: __("Reveal (Slide Up & Scale)", "business-card-block"), value: "reveal" },
                          { label: __("Slide (Elegant Side Entry)", "business-card-block"), value: "slide" },
                          { label: __("Flip (3D Depth Reveal)", "business-card-block"), value: "flip" },
                          { label: __("Polaroid (Blur to Sharp)", "business-card-block"), value: "blur" },
                          { label: __("Zoom (Perspective Entry)", "business-card-block"), value: "zoom" },
                        ]}
                        onChange={(val) => updateAnimations("type", val)}
                      />
                      <ToggleControl
                        className='mt20'
                        label={__("Replay on Scroll", "business-card-block")}
                        checked={animations?.replay}
                        onChange={(val) => updateAnimations("replay", val)}
                        help={animations?.replay ? __("Animation will play every time it enters view.", "business-card-block") : __("Animation will play only once.", "business-card-block")}
                      />
                      <SelectControl
                        className='mt20'
                        label={__("Easing Function", "business-card-block")}
                        value={animations?.easing}
                        options={[
                          { label: __("Smooth (Quart Out)", "business-card-block"), value: "cubic-bezier(0.22, 1, 0.36, 1)" },
                          { label: __("Bouncy (Back Out)", "business-card-block"), value: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
                          { label: __("Linear", "business-card-block"), value: "linear" },
                          { label: __("Standard Ease", "business-card-block"), value: "ease" },
                        ]}
                        onChange={(val) => updateAnimations("easing", val)}
                      />
                      <RangeControl
                        className='mt20'
                        label={__("Intensity / Distance", "business-card-block")}
                        value={animations?.intensity}
                        onChange={(val) => updateAnimations("intensity", val)}
                        min={0}
                        max={2}
                        step={0.1}
                      />
                    </>
                  )}

                  {tab.name === "timing" && (
                    <>
                      <RangeControl
                        label={__("Duration (s)", "business-card-block")}
                        value={animations?.duration}
                        onChange={(val) => updateAnimations("duration", val)}
                        min={0.1}
                        max={3}
                        step={0.1}
                      />
                      <RangeControl
                        className='mt20'
                        label={__("Initial Delay (s)", "business-card-block")}
                        value={animations?.delay}
                        onChange={(val) => updateAnimations("delay", val)}
                        min={0}
                        max={2}
                        step={0.05}
                      />
                      <RangeControl
                        className='mt20'
                        label={__("Stagger Delay (s)", "business-card-block")}
                        value={animations?.stagger}
                        onChange={(val) => updateAnimations("stagger", val)}
                        min={0}
                        max={0.5}
                        step={0.01}
                      />
                    </>
                  )}
                </div>
              )}
            </TabPanel>
          </div>
        )}
      </PanelBody>
    </>
  );
};

export default Animations;
