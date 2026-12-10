<?php
/**
 * Render the QR section inside every card layout, for visual review.
 *
 *   php tests/manual/preview-qr.php
 *
 * Writes qr-preview.html: each theme's real structure, the real compiled
 * stylesheet from build/, real QR codes from includes/Card/QR.php, and the same
 * custom properties src/utils/qrStyle.js emits — shown at desktop, tablet and
 * phone widths so the placement can be judged without installing anything.
 *
 * This exists because the QR redesign is a visual change: the markup and CSS
 * can be verified by reading, but "does it look like it belongs" cannot.
 *
 * @package BusinessCardBlock
 */

define( 'ABSPATH', __DIR__ );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'WEEK_IN_SECONDS', 604800 );

$GLOBALS['uid']        = 0;
$GLOBALS['transients'] = array();

function __( $t, $d = null ) { return $t; }
function esc_attr( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function esc_html( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function absint( $n ) { return abs( (int) $n ); }
function wp_unique_id( $p = '' ) { return $p . ( ++$GLOBALS['uid'] ); }
function wp_json_encode( $d, $f = 0 ) { return json_encode( $d, $f ); }
function sanitize_text_field( $t ) { return trim( preg_replace( '/[\r\n\t ]+/', ' ', strip_tags( (string) $t ) ) ); }
function wp_strip_all_tags( $t, $b = false ) { return strip_tags( (string) $t ); }
function sanitize_file_name( $n ) { return preg_replace( '/[^A-Za-z0-9._-]/', '-', (string) $n ); }
function is_email( $e ) { return (bool) filter_var( $e, FILTER_VALIDATE_EMAIL ); }
function is_wp_error( $t ) { return $t instanceof WP_Error; }
function home_url( $p = '/' ) { return 'https://example.test' . $p; }
function esc_url_raw( $u, $p = null ) { return trim( (string) $u ); }
class WP_Error {
	public $code;
	public $message;
	function __construct( $c = '', $m = '', $d = null ) {
		$this->code    = $c;
		$this->message = $m;
	}
}

$root = dirname( dirname( __DIR__ ) );
require_once $root . '/includes/Card/QR.php';

use BusinessCardBlock\Card\QR;

/**
 * A representative vCard payload, so the codes have realistic density.
 */
$payload = "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Alexandra Bennett\r\nN:Bennett;Alexandra;;;\r\n"
	. "TITLE:Realtor\r\nORG:Bennett & Co. Realty\r\nTEL;TYPE=CELL:+1 415 555 0192\r\n"
	. "EMAIL;TYPE=INTERNET:alex@bennettrealty.com\r\nURL:https://bennettrealty.com\r\n"
	. "ADR;TYPE=WORK:;;120 Market Street\\, Suite 400;San Francisco;CA;;\r\nEND:VCARD\r\n";

/**
 * Each layout, with the tokens qrStyleCSS() would emit for that theme's preset.
 *
 * accent = contactIconColors.bg, label = titleColor, radius derived from
 * border.radius — exactly the derivation in src/utils/qrStyle.js.
 */
$themes = array(
	array(
		'slug'   => 'default',
		'name'   => 'Default',
		'note'   => 'Contacts and QR share a row above 540px; stacked below.',
		'accent' => '#4527a4',
		'label'  => '#828282',
		'radius' => 10,
		'size'   => 128,
		'card'   => array( 'bg' => 'transparent', 'radius' => '0px', 'pad' => '30px 25px', 'name' => '#4527a4' ),
	),
	array(
		'slug'   => 'theme3',
		'name'   => 'Theme 3 — sidebar',
		'note'   => 'QR lives in the coloured sidebar with the company name and socials. No eyebrow: the column is narrow.',
		'accent' => '#ffffff',
		'label'  => '#ffffff',
		'radius' => 14,
		'size'   => 88,
		'card'   => array( 'bg' => '#3b82f6', 'radius' => '16px', 'pad' => '0', 'name' => '#ffffff' ),
	),
	array(
		'slug'   => 'theme4',
		'name'   => 'Theme 4 — card content',
		'note'   => 'QR sits beside the contact list inside .bcb-card-content above 460px.',
		'accent' => '#3b82f6',
		'label'  => '#1f2937',
		'radius' => 14,
		'size'   => 104,
		'card'   => array( 'bg' => '#f9fafb', 'radius' => '16px', 'pad' => '0', 'name' => '#1f2937' ),
	),
	array(
		'slug'   => 'theme6',
		'name'   => 'Theme 6 — sidebar plus card content',
		'note'   => 'The layout that broke. A definite QR width now stops the square SVG growing without bound inside the auto-sized grid column.',
		'accent' => '#3b82f6',
		'label'  => '#1f2937',
		'radius' => 14,
		'size'   => 104,
		'card'   => array( 'bg' => '#ffffff', 'radius' => '16px', 'pad' => '0', 'name' => '#111827' ),
	),
	array(
		'slug'   => 'minimal_qr',
		'name'   => 'Minimal QR',
		'note'   => 'The code is the subject, between the identity block and the contact chips.',
		'accent' => '#111827',
		'label'  => '#6b7280',
		'radius' => 14,
		'size'   => 160,
		'card'   => array( 'bg' => '#ffffff', 'radius' => '16px', 'pad' => '28px 24px', 'name' => '#111827' ),
	),
);

$icon = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><path d='M347.1 24.6c7.7-18.6 28-28.5 47.4-23.2l88 24C499.9 30.2 512 46 512 64c0 247.4-200.6 448-448 448c-18 0-33.8-12.1-38.6-29.5l-24-88c-5.3-19.4 4.6-39.7 23.2-47.4l96-40c16.3-6.8 35.2-2.1 46.3 11.6L207.3 368c70.4-33.3 127.4-90.3 160.7-160.7L318.7 167c-13.7-11.2-18.4-30-11.6-46.3l40-96z'/></svg>";

$contacts = array(
	array( '(415) 555-0192', $icon ),
	array( 'alex@bennettrealty.com', $icon ),
	array( 'www.bennettrealty.com', $icon ),
	array( '120 Market Street, Suite 400', $icon ),
);

/**
 * The QR section markup, matching CardQR in src/utils/cardRuntime.js.
 *
 * @param array  $theme Theme row.
 * @param string $svg   QR SVG.
 * @param bool   $badge Whether to draw the centre mark.
 * @return string
 */
function qr_section( $theme, $svg, $badge = false ) {
	$out = '<div class="bcb-qr bcb-qr--panel">';

	if ( 'theme3' !== $theme['slug'] ) {
		$out .= '<p class="bcb-qr-label">Scan to connect</p>';
	}

	$out .= '<div class="bcb-qr-plate">';
	$out .= '<div class="bcb-qr-image">' . $svg . '</div>';

	if ( $badge ) {
		$out .= '<span class="bcb-qr-badge" aria-hidden="true">AB</span>';
	}

	$out .= '</div>';
	$out .= '<p class="bcb-qr-caption">Save my contact instantly</p>';
	$out .= '</div>';

	return $out;
}

/**
 * Contact rows, matching ContactRow output.
 *
 * @param array $contacts Rows of [ text, icon svg ].
 * @return string
 */
function contact_rows( $contacts ) {
	$out = '<div class="contacts">';
	foreach ( $contacts as $c ) {
		$out .= '<div class="contact"><a class="bcb-contact-link" href="#">'
			. '<span class="icon" aria-hidden="true">' . $c[1] . '</span>'
			. '<p class="text">' . esc_html( $c[0] ) . '</p></a></div>';
	}
	return $out . '</div>';
}

/**
 * Build one card in a given theme.
 *
 * @param array  $theme    Theme row.
 * @param array  $contacts Contact rows.
 * @param string $svg      QR SVG.
 * @param bool   $badge    Draw the centre mark.
 * @return string
 */
function card( $theme, $contacts, $svg, $badge = false ) {
	$slug   = $theme['slug'];
	$header = '<div class="header"><div class="bcb-header-text">'
		. '<h3 class="name">Alexandra Bennett</h3>'
		. '<p class="title">Realtor</p>'
		. '<span class="separator"></span>'
		. '</div></div>';

	if ( 'theme3' === $slug ) {
		return '<div class="bcbBusinessCard theme3">'
			. '<div class="bcb-card-content">' . $header . contact_rows( $contacts ) . '</div>'
			. '<div class="card-sidebar"><div class="sidebar-content">'
			. '<p class="company">Bennett &amp; Co. Realty</p>'
			. qr_section( $theme, $svg, $badge )
			. '<div class="social-icons"></div>'
			. '</div></div>'
			. '</div>';
	}

	if ( 'theme6' === $slug ) {
		return '<div class="bcbBusinessCard theme6">'
			. '<div class="card-sidebar"><div class="sidebar-content">'
			. '<div class="bg-circles"><span class="circle-1"></span><span class="circle-2"></span></div>'
			. '<div class="initial">A</div>'
			. '</div></div>'
			. '<div class="bcb-card-content">' . $header . contact_rows( $contacts )
			. qr_section( $theme, $svg, $badge )
			. '</div></div>';
	}

	if ( 'theme4' === $slug ) {
		return '<div class="bcbBusinessCard theme4">'
			. '<div class="bcb-card-content">' . $header . contact_rows( $contacts )
			. qr_section( $theme, $svg, $badge )
			. '</div></div>';
	}

	if ( 'minimal_qr' === $slug ) {
		return '<div class="bcbBusinessCard minimal_qr">'
			. $header
			. qr_section( $theme, $svg, $badge )
			. contact_rows( $contacts )
			. '</div>';
	}

	return '<div class="bcbBusinessCard default">'
		. $header . contact_rows( $contacts )
		. qr_section( $theme, $svg, $badge )
		. '</div>';
}

$css_file = $root . '/build/blocks/card/view.css';
if ( ! file_exists( $css_file ) ) {
	fwrite( STDERR, "build/blocks/card/view.css not found — run npm run build first.\n" );
	exit( 1 );
}
$view_css = file_get_contents( $css_file );

$widths = array(
	array( 'Desktop', 660 ),
	array( 'Tablet', 480 ),
	array( 'Phone', 360 ),
);

$page  = "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">\n";
$page .= "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n";
$page .= "<title>QR placement preview</title>\n";
$page .= "<style>\n";
$page .= "body{margin:0;padding:28px 18px 80px;background:#f6f7f9;color:#16151a;font:15px/1.6 system-ui,-apple-system,'Segoe UI',sans-serif}\n";
$page .= ".wrap{max-width:1180px;margin:0 auto}\n";
$page .= "h1{font-size:1.6rem;margin:0 0 6px;letter-spacing:-.02em}\n";
$page .= ".sub{color:#666;margin:0 0 26px;max-width:70ch}\n";
$page .= "h2{font-size:1.05rem;margin:34px 0 3px}\n";
$page .= ".note{color:#666;font-size:13.5px;margin:0 0 14px;max-width:74ch}\n";
$page .= ".row{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}\n";
$page .= ".vp{background:#fff;border:1px solid #e3e5ea;border-radius:12px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.05)}\n";
$page .= ".vp>.cap{font:11px/1 ui-monospace,monospace;letter-spacing:.09em;text-transform:uppercase;color:#8a8a95;margin:0 0 12px}\n";
$page .= ".stage{overflow:hidden}\n";
$page .= "hr{border:0;border-top:1px solid #e3e5ea;margin:34px 0 0}\n";
$page .= "</style>\n";
$page .= "<style>\n" . $view_css . "\n</style>\n";

// Per-theme tokens: exactly what qrStyleCSS() emits, plus the card surface the
// theme preset would have produced.
$page .= "<style>\n";
foreach ( $themes as $t ) {
	$s = '.demo-' . $t['slug'];
	$page .= "$s .bcb-qr{--bcb-qr-accent:{$t['accent']};--bcb-qr-label:{$t['label']};--bcb-qr-radius:{$t['radius']}px;--bcb-qr-size:{$t['size']}px}\n";
	$page .= "$s .bcbBusinessCard{background:{$t['card']['bg']};border-radius:{$t['card']['radius']};padding:{$t['card']['pad']};box-shadow:0 10px 25px rgba(0,0,0,.12)}\n";
	$page .= "$s .name{color:{$t['card']['name']};font-size:26px;font-weight:700;margin:0}\n";
	$page .= "$s .title{color:{$t['label']};font-size:15px;margin:2px 0 0}\n";
	$page .= "$s .separator{display:inline-block;width:44px;height:2px;background:{$t['label']};opacity:.5;margin-top:10px}\n";
	$page .= "$s .contacts .contact .icon{color:#fff;background:{$t['accent']};width:32px;height:32px;padding:8px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}\n";
	$page .= "$s .contacts .contact .icon svg{width:14px;height:14px;fill:currentColor}\n";
	$page .= "$s .contacts .contact{display:flex;align-items:center;gap:12px;margin-bottom:8px}\n";
	$page .= "$s .contacts .contact .text{color:{$t['label']};font-size:14px;margin:0}\n";
	$page .= "$s .card-sidebar{background:#1e40af}\n";
	$page .= "$s .company{color:#fff;font-size:12px;font-weight:600;margin:0 0 8px}\n";
}
$page .= "</style>\n</head><body><div class=\"wrap\">\n";

$page .= "<h1>QR placement preview</h1>\n";
$page .= "<p class=\"sub\">The real compiled stylesheet, the real encoder output, and the same custom properties each card emits. Every colour and radius in the QR panel is derived from that theme's own accent and border radius &mdash; nothing here defines a palette of its own. Resize the window too; the viewports below are fixed widths so all three states are visible at once.</p>\n";

foreach ( $themes as $t ) {
	$svg = QR::svg(
		$payload,
		array( 'size' => $t['size'], 'ecc' => 'Q', 'title' => 'Scan to save Alexandra Bennett' )
	);
	$svg = is_wp_error( $svg ) ? '' : $svg;

	$page .= '<h2>' . esc_html( $t['name'] ) . "</h2>\n";
	$page .= '<p class="note">' . esc_html( $t['note'] ) . "</p>\n";
	$page .= '<div class="row demo-' . $t['slug'] . "\">\n";

	foreach ( $widths as $w ) {
		$page .= '<div class="vp" style="width:' . ( $w[1] + 32 ) . 'px">';
		$page .= '<p class="cap">' . $w[0] . ' &middot; ' . $w[1] . 'px</p>';
		$page .= '<div class="stage" style="width:' . $w[1] . 'px">';
		$page .= card( $t, $contacts, $svg, false );
		$page .= '</div></div>';
	}

	$page .= "</div>\n";
}

// The optional centre mark, shown once rather than on every theme.
$badge_svg = QR::svg( $payload, array( 'size' => 160, 'ecc' => 'Q', 'title' => 'Scan to save Alexandra Bennett' ) );
$badge_svg = is_wp_error( $badge_svg ) ? '' : $badge_svg;

$page .= "<hr>\n<h2>Optional centre mark</h2>\n";
$page .= "<p class=\"note\">Off by default. When enabled, error correction is raised to Q automatically so the obstruction stays within the code's tolerance. Scan this one before shipping it &mdash; a badge is still an obstruction.</p>\n";
$page .= '<div class="row demo-minimal_qr"><div class="vp" style="width:392px"><p class="cap">With initials</p><div class="stage" style="width:360px">';
$page .= card( $themes[3], array_slice( $contacts, 0, 2 ), $badge_svg, true );
$page .= "</div></div></div>\n";


// ---------------------------------------------------------------- flip mode
//
// The flip is hover-driven, which a static file cannot show. So each pair below
// renders the same markup twice: once at rest, and once with .is-flipped
// applied — which is exactly the class the toggle button and the tap handler
// set. The CSS is the real compiled stylesheet; the per-card rules mirror what
// src/utils/qrModeStyle.js emits.

$flip_svg = QR::svg( $payload, array( 'size' => 132, 'ecc' => 'M', 'title' => 'Scan to save Alexandra Bennett' ) );
$flip_svg = is_wp_error( $flip_svg ) ? '' : $flip_svg;

/**
 * One flip card, in a given state.
 *
 * @param array  $theme    Theme row.
 * @param array  $contacts Contact rows.
 * @param string $svg      QR SVG.
 * @param string $position Back-face placement preset.
 * @param bool   $flipped  Render already turned over.
 * @param string $id       Unique id for the per-card rules.
 * @return string
 */
function flip_card( $theme, $contacts, $svg, $position, $flipped, $id ) {
	$presets = array(
		'center'       => array( 'center', 'center' ),
		'top-right'    => array( 'flex-start', 'flex-end' ),
		'bottom-left'  => array( 'flex-end', 'flex-start' ),
	);
	list( $ai, $jc ) = isset( $presets[ $position ] ) ? $presets[ $position ] : $presets['center'];

	$c = $theme['card'];

	$css = '<style>'
		. "#$id .bcb-flip-backCard{background-color:" . $c['bg'] . ';border-radius:' . $c['radius']
		. ';width:' . ( 'minimal_qr' === $theme['slug'] ? '340px' : '400px' ) . ';min-height:auto}'
		. "#$id .bcb-flip-backInner{align-items:$ai;justify-content:$jc}"
		. '</style>';

	$front = card( $theme, $contacts, '', false );

	return '<div id="' . $id . '">' . $css
		. '<div class="bcb-flip-wrap">'
		. '<div class="bcb-flip' . ( $flipped ? ' is-flipped' : '' ) . '">'
		. '<div class="bcb-flip-inner">'
		. '<div class="bcb-flip-face bcb-flip-front">' . $front . '</div>'
		. '<div class="bcb-flip-face bcb-flip-back"><div class="bcb-flip-backCard">'
		. '<div class="bcb-flip-backInner">'
		. '<div class="bcb-qr bcb-qr--flip">'
		. '<p class="bcb-qr-label">Scan to connect</p>'
		. '<div class="bcb-qr-plate"><div class="bcb-qr-image">' . $svg . '</div></div>'
		. '<p class="bcb-qr-caption">Save my contact instantly</p>'
		. '</div></div></div></div>'
		. '</div>'
		. '</div>'
		. '<button type="button" class="bcb-flip-toggle">'
		. ( $flipped ? 'Show contact details' : 'Show QR code' ) . '</button>'
		. '</div></div>';
}

$page .= "<hr>\n<h2>Interactive flip</h2>\n";
$page .= "<p class=\"note\">Front is the existing card, untouched. The back shell repeats that card's own background, radius and shadow, so the reverse reads as the same card rather than a generic panel. Each pair shows at rest and turned over; on a real page the turn happens on hover, on tap, or from the button.</p>\n";

$flip_i = 0;

foreach ( array( $themes[0], $themes[2] ) as $t ) {
	foreach ( array( 'center', 'top-right', 'bottom-left' ) as $pos ) {
		$page .= '<div class="row demo-default">';
		foreach ( array( false, true ) as $state ) {
			$flip_i++;
			$page .= '<div class="vp" style="width:452px"><p class="cap">'
				. esc_html( $t['name'] . ' — back ' . $pos . ( $state ? ' (turned over)' : ' (at rest)' ) )
				. '</p><div class="stage" style="width:420px">'
				. flip_card( $t, $contacts, $flip_svg, $pos, $state, 'flip' . $flip_i )
				. '</div></div>';
		}
		$page .= "</div>\n";
	}
}

// ------------------------------------------------------------ reveal overlay
//
// Hover cannot be shown in a static file, so each pair renders the same markup
// closed and then open — .is-open being exactly the class a tap or Enter sets.

$reveal_svg = QR::svg( $payload, array( 'size' => 150, 'ecc' => 'M', 'title' => 'Scan to save Alexandra Bennett' ) );
$reveal_svg = is_wp_error( $reveal_svg ) ? '' : $reveal_svg;

/**
 * One reveal card, in a given state.
 *
 * @param array  $theme    Theme row.
 * @param array  $contacts Contact rows.
 * @param string $svg      QR SVG.
 * @param string $corner   Trigger corner.
 * @param bool   $open     Render with the overlay open.
 * @param string $id       Unique id for the per-card rules.
 * @return string
 */
function reveal_card( $theme, $contacts, $svg, $corner, $open, $id ) {
	$c = $theme['card'];

	// Mirrors revealCSS() in src/utils/qrModeStyle.js: a see-through card gets a
	// solid ground so the code is not read over the contact list.
	$see_through = in_array( $c['bg'], array( 'transparent', '#0000', '' ), true );
	$panel_bg    = $see_through ? '#fff' : $c['bg'];

	$css = '<style>'
		. "#$id .bcb-reveal-panel{background:" . $panel_bg . ';border-radius:' . $c['radius'] . '}'
		. "#$id .bcb-reveal-trigger{border-radius:" . $c['radius'] . '}'
		. '</style>';

	$glyph = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">'
		. '<path d="M3 3h7v7H3V3zm2 2v3h3V5H5zM14 3h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5z"/>'
		. '<path d="M13 13h2v2h-2v-2zm4 0h2v2h-2v-2zm2 2h2v2h-2v-2zm-4 2h2v2h-2v-2zm4 2h2v2h-2v-2zm-6 2h2v2h-2v-2z"/>'
		. '</svg>';

	return '<div id="' . $id . '">' . $css
		. '<div class="bcb-reveal is-' . $corner . ( $open ? ' is-open' : '' ) . '">'
		. '<div class="bcb-reveal-card">' . card( $theme, $contacts, '', false ) . '</div>'
		. '<button type="button" class="bcb-reveal-trigger">' . $glyph . '</button>'
		. '<div class="bcb-reveal-panel"><div class="bcb-reveal-panelInner">'
		. '<div class="bcb-qr bcb-qr--reveal">'
		. '<p class="bcb-qr-label">Scan to connect</p>'
		. '<div class="bcb-qr-plate"><div class="bcb-qr-image">' . $svg . '</div></div>'
		. '<p class="bcb-qr-caption">Save my contact instantly</p>'
		. '</div></div>'
		. '<button type="button" class="bcb-reveal-close"><span aria-hidden="true">&times;</span></button>'
		. '</div>'
		. '</div></div>';
}

$page .= "<hr>\n<h2>Reveal overlay</h2>\n";
$page .= "<p class=\"note\">A small QR glyph sits in a corner, clear of the identity and contact rows. Hovering it expands the code across the whole card; the close button returns to the details. The overlay takes the card's own background and radius, except where the card is transparent — then it falls back to a solid ground so the code is not read over the contact list.</p>\n";

$rv_i = 0;

foreach ( array( $themes[0], $themes[2], $themes[4] ) as $t ) {
	$page .= '<div class="row demo-default">';
	foreach ( array( false, true ) as $state ) {
		$rv_i++;
		$page .= '<div class="vp" style="width:452px"><p class="cap">'
			. esc_html( $t['name'] . ( $state ? ' — overlay open' : ' — closed, glyph top right' ) )
			. '</p><div class="stage" style="width:420px">'
			. reveal_card( $t, $contacts, $reveal_svg, 'top-right', $state, 'rv' . $rv_i )
			. '</div></div>';
	}
	$page .= "</div>\n";
}

$page .= "</div></body></html>\n";

file_put_contents( __DIR__ . '/qr-preview.html', $page );

echo "  wrote tests/manual/qr-preview.html (" . number_format( strlen( $page ) ) . " bytes)\n";
echo "  " . count( $themes ) . " layouts x " . count( $widths ) . " widths, plus the centre-mark example.\n";
echo "  Open it and check the QR reads as part of each card.\n";
