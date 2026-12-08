import { useState, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';


import './ShortcodeClip.scss'
const CopyIcon = () => (
	<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
		<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
		<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
	</svg>
);

const CheckIcon = () => (
	<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
		<polyline points="20 6 9 17 4 12" />
	</svg>
);

const ShortcodeIcon = () => (
	<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
		<polyline points="8 7 3 12 8 17" />
		<polyline points="16 7 21 12 16 17" />
	</svg>
);

/**
 * Modern shortcode "copy clip" shown above a Business Card block in the editor.
 * Self-contained: robust copy (Clipboard API → execCommand fallback) with a
 * brief "Copied!" confirmation state.
 */
const ShortcodeClip = ({ shortCode }) => {
	const [copied, setCopied] = useState(false);
	const timer = useRef(null);

	const flash = () => {
		setCopied(true);
		if (timer.current) {
			clearTimeout(timer.current);
		}
		timer.current = setTimeout(() => setCopied(false), 1800);
	};

	const copy = (e) => {
		e?.preventDefault();
		e?.stopPropagation();

		if (!shortCode) {
			return;
		}

		if (navigator.clipboard?.writeText) {
			navigator.clipboard.writeText(shortCode).then(flash).catch(fallback);
		} else {
			fallback();
		}

		function fallback() {
			const ta = document.createElement('textarea');
			ta.value = shortCode;
			ta.style.position = 'fixed';
			ta.style.left = '-9999px';
			document.body.appendChild(ta);
			ta.focus();
			ta.select();
			try {
				document.execCommand('copy');
				flash();
			} catch (err) {
				// no-op: copy unsupported
			}
			document.body.removeChild(ta);
		}
	};

	return (
		<div className={`bcbShortcodeClip${copied ? ' is-copied' : ''}`}>
			<span className="bcbShortcodeClip__tag">
				<ShortcodeIcon />
				{__('Shortcode', 'business-card-block')}
			</span>

			<button
				type="button"
				className="bcbShortcodeClip__field"
				onClick={copy}
				title={__('Click to copy', 'business-card-block')}
			>
				<code className="bcbShortcodeClip__code">{shortCode}</code>

				<span className="bcbShortcodeClip__btn">
					{copied ? <CheckIcon /> : <CopyIcon />}
					<span className="bcbShortcodeClip__btnText">
						{copied ? __('Copied!', 'business-card-block') : __('Copy', 'business-card-block')}
					</span>
				</span>
			</button>

			<span className="bcbShortcodeClip__hint">
				{__('Paste it into any post, page, or widget.', 'business-card-block')}
			</span>
		</div>
	);
};

export default ShortcodeClip;
