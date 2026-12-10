import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';

/**
 * A step's text, which may mark words with <strong> or <code>.
 *
 * Built as React elements, never as HTML: a translation can use those two
 * tags and nothing else, and a malformed one shows as plain text.
 */
const StepText = ({ text }) => {
    if ('string' !== typeof text) {
        return null;
    }

    try {
        return createInterpolateElement(text, { strong: <strong />, code: <code /> });
    } catch (e) {
        return text.replace(/<[^>]*>/g, '');
    }
};


const ShortcodeIcon =<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width={16} height={16} fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round'>
    <polyline points='16 18 22 12 16 6' />
    <polyline points='8 6 2 12 8 18' />
</svg>;
const GutenbergIcon = <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width={16} height={16} fill='currentColor'>
    <path d='M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1 14H7v-2h4v2zm0-4H7v-2h4v2zm0-4H7V6h4v2zm6 8h-4v-2h4v2zm0-4h-4v-2h4v2zm0-4h-4V6h4v2z' />
</svg>;
const ElementorIcon = <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width={16} height={16} fill='currentColor'>
    <path d='M21 4H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM8 17H6V7h2v10zm5 0h-2V7h2v10zm5 0h-2V7h2v10z' />
</svg>;
const ThemeIcon = <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width={16} height={16} fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round'>
    <polyline points='4 17 10 11 4 5' />
    <line x1='12' y1='19' x2='20' y2='19' />
</svg>;

// Fallbacks for a consumer that ships no tabs of its own. Built on call so the
// labels are translated after WordPress has printed this script's locale data.
const defaultTabs = () => [
    {
        key: 'shortcode',
        label: __('ShortCode', 'business-card-block'),
        icon: ShortcodeIcon,
        steps: [
            { num: 1, title: __('Add a New Item', 'business-card-block'), body: __('Create your saved entry from your plugin\'s admin list — set the source, options, and design.', 'business-card-block') },
            { num: 2, title: __('Copy the Shortcode', 'business-card-block'), body: __('Each saved entry exposes a shortcode you can copy from the list table.', 'business-card-block') },
            { num: 3, title: __('Paste It Anywhere', 'business-card-block'), body: __('Drop the shortcode into any post, page, widget area, or theme template to render it.', 'business-card-block') }
        ]
    },
    {
        key: 'gutenberg',
        label: __('Gutenberg', 'business-card-block'),
        icon: GutenbergIcon,
        steps: [
            { num: 1, title: __('Open the Block Editor', 'business-card-block'), body: __('Edit any post or page where you want this plugin\'s output to appear.', 'business-card-block') },
            { num: 2, title: __('Insert the Block', 'business-card-block'), body: __('Click + (Add block), search for the plugin\'s block, and insert it.', 'business-card-block') },
            { num: 3, title: __('Configure Inline', 'business-card-block'), body: __('Tune options from the sidebar — every change previews live.', 'business-card-block') }
        ]
    }
];

/**
 * Admin2 GettingStartedTabs
 *
 * Tabbed "how to use the plugin" panel. Each tab renders a 3-step walkthrough
 * with optional inline action links. The tab set is fully data-driven so each
 * plugin ships its own (ShortCode / Gutenberg / Elementor / WooCommerce / etc.).
 *
 * @param {object} props
 * @param {object}   [props.pages]   - { docs } URL used for the "Read the Full Documentation" CTA.
 * @param {string}   [props.docsUrl] - Fallback docs URL if pages.docs is absent.
 * @param {string}   [props.title]    - Defaults to a translated "Getting Started".
 * @param {string}   [props.subtitle] - Defaults to a translated one-liner.
 * @param {Array}    [props.tabs]    - Array of { key, label, icon, steps:[{ num, title, body, link?:{ url, label } }] }.
 *                                     Falls back to defaultTabs() when empty.
 *                                     Step `body` may mark words with <strong> or <code> (see StepText).
 * @returns {JSX.Element}
 */
const GettingStartedTabs = ({
    pages,
    docsUrl,
    title,
    subtitle,
    tabs
}) => {
    const [active, setActive] = useState(0);
    const resolvedDocs = pages?.docs || docsUrl || 'https://bplugins.com/';

    const resolvedTitle = title || __('Getting Started', 'business-card-block');
    const resolvedSubtitle = subtitle || __("Pick how you'd like to embed your output — the steps below adapt to your editor.", 'business-card-block');
    const resolvedTabs = tabs?.length ? tabs : defaultTabs();

    if (!resolvedTabs?.length) return null;

    return <div className='bcbGettingStarted bcbGsTabbed bPlDashboardCard'>
        <div className='bcbGsHeader'>
            <h2>{resolvedTitle}</h2>
            <p>{resolvedSubtitle}</p>
        </div>

        <div className='bcbGsTabsNav' role='tablist'>
            {resolvedTabs.map((tab, index) => (
                <button
                    key={tab.key || index}
                    type='button'
                    role='tab'
                    aria-selected={active === index}
                    className={`bcbGsTab ${active === index ? 'isActive' : ''}`}
                    onClick={() => setActive(index)}
                >
                    <span className='bcbGsTabIcon'>{tab.icon}</span>
                    <span>{tab.label}</span>
                </button>
            ))}
        </div>

        <div className='bcbGsTabsViewport'>
            <div className='bcbGsTabsTrack' style={{ transform: `translateX(-${active * 100}%)` }}>
                {resolvedTabs.map((tab, tIdx) => (
                    <div key={tab.key || tIdx} className='bcbGsTabPanel' role='tabpanel' aria-hidden={active !== tIdx}>
                        <div className='bcbGsSteps'>
                            {tab.steps?.map((step, sIdx) => (
                                <div key={step.num || sIdx} className='bcbGsStep'>
                                    <span className='bcbGsStepNum'>{step.num || sIdx + 1}</span>

                                    <div className='bcbGsStepBody'>
                                        <h3>{step.title}</h3>
                                        <p><StepText text={step.body} /></p>
                                        {step.link && <a className='bcbGsLink' href={step.link.url}>{step.link.label} →</a>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className='bcbGsDocs'>
            <div>
                <h3>{__('Read the Full Documentation', 'business-card-block')}</h3>
                <p>{__('Browse guides, settings reference, and examples for every feature.', 'business-card-block')}</p>
            </div>

            <a className='bcbGsDocsBtn' href={resolvedDocs} target='_blank' rel='noopener noreferrer'>{__('Open Documentation →', 'business-card-block')}</a>
        </div>
    </div>;
};

// Expose the pre-built tab icons so consumers can build their own tabs array
// without re-implementing inline SVGs.
export const gsIcons = {
    shortcode: ShortcodeIcon,
    gutenberg: GutenbergIcon,
    elementor: ElementorIcon,
    theme: ThemeIcon
};

export default GettingStartedTabs;
