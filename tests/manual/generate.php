<?php
/**
 * Generate real, scannable/importable artefacts for the manual checks.
 *
 *   php tests/manual/generate.php
 *
 * Writes .vcf files you can open in a contacts app and an HTML page whose QR
 * codes you can scan with a phone. Everything is produced by the same
 * includes/Card/ code the plugin runs, so what you test is what ships.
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
function get_the_ID() { return 0; }
function get_permalink( $i ) { return false; }
function wp_enqueue_style( $h ) {}
function current_user_can( $c, $o = null ) { return false; }
function get_block_wrapper_attributes() { return 'class="wp-block-business-card"'; }
function get_transient( $k ) { return isset( $GLOBALS['transients'][ $k ] ) ? $GLOBALS['transients'][ $k ] : false; }
function set_transient( $k, $v, $e ) { $GLOBALS['transients'][ $k ] = $v; return true; }
function esc_url_raw( $u, $p = null ) {
	$u = trim( (string) $u );
	if ( '' === $u ) {
		return '';
	}
	if ( preg_match( '#^([a-z][a-z0-9+.-]*):#i', $u, $m ) && $p && ! in_array( strtolower( $m[1] ), $p, true ) ) {
		return '';
	}
	return $u;
}
class WP_Error {
	public $code;
	public $message;
	function __construct( $c = '', $m = '', $d = null ) {
		$this->code    = $c;
		$this->message = $m;
	}
}

$dir = dirname( dirname( __DIR__ ) ) . '/includes/Card/';
foreach ( array( 'Contacts', 'Model', 'VCard', 'QR', 'Schema', 'Render' ) as $c ) {
	require_once $dir . $c . '.php';
}

use BusinessCardBlock\Card\Model;
use BusinessCardBlock\Card\QR;
use BusinessCardBlock\Card\Schema;
use BusinessCardBlock\Card\VCard;

$out = __DIR__;

/**
 * The cases worth checking by hand. Each targets a specific way vCard import or
 * QR scanning tends to break.
 */
$cases = array(
	'full'      => array(
		'label' => 'Everything filled in',
		'why'   => 'The common case. Check every field lands in the right place in Contacts.',
		'attrs' => array(
			'name'         => 'Jane Q. Doe',
			'title'        => 'Head of Engineering',
			'businessCard' => array( 'company' => 'Acme Ltd', 'isDownloadBtn' => true ),
			'avatar'       => array( 'url' => 'https://www.gravatar.com/avatar/00000000000000000000000000000000?s=200&d=mp' ),
			'showAvatar'   => true,
			'contacts'     => array(
				array( 'type' => 'address', 'text' => '1 Long Street, Suite 400, Springfield, IL 62704' ),
				array( 'type' => 'phone',   'text' => '+1 555 010 9999' ),
				array( 'type' => 'email',   'text' => 'jane@example.com' ),
				array( 'type' => 'website', 'text' => 'https://example.com' ),
			),
			'socials'      => array( array( 'link' => 'https://linkedin.com/in/janedoe' ) ),
		),
	),
	'messaging' => array(
		'label' => 'All five messaging apps',
		'why'   => 'WhatsApp, Telegram and Skype export as URLs; IMO and WeChat as plain IDs. Confirm none of them corrupt the file.',
		'attrs' => array(
			'name'     => 'Ravi Kumar',
			'title'    => 'Sales Lead',
			'contacts' => array(
				array( 'type' => 'phone',    'text' => '+880 1711-223344' ),
				array( 'type' => 'whatsapp', 'text' => '+880 1711-223344' ),
				array( 'type' => 'telegram', 'text' => '@ravikumar' ),
				array( 'type' => 'skype',    'text' => 'live:ravi.kumar' ),
				array( 'type' => 'imo',      'text' => '+8801711223344' ),
				array( 'type' => 'wechat',   'text' => 'ravi-wx-88' ),
			),
		),
	),
	'utf8'      => array(
		'label' => 'Accents, CJK and punctuation',
		'why'   => 'The classic corruption case. Every glyph must survive import, and the 75-octet fold must not split a character.',
		'attrs' => array(
			'name'         => 'Zoe Muller-Odegard 中文名',
			'title'        => 'Directrice Generale — Ventes & Marketing',
			'businessCard' => array( 'company' => 'Unicode Ltd; Aether, Inc.' ),
			'contacts'     => array(
				array( 'type' => 'address', 'text' => '12 Rue de la Paix, 3e etage, 75002 Paris, France' ),
				array( 'type' => 'email',   'text' => 'zoe@example.com' ),
				array( 'type' => 'phone',   'text' => '+33 1 42 00 00 00' ),
			),
		),
	),
	'minimal'   => array(
		'label' => 'Only a name and an email',
		'why'   => 'Absent optional fields must be omitted entirely, not written as empty properties.',
		'attrs' => array(
			'name'     => 'Sam',
			'contacts' => array( array( 'type' => 'email', 'text' => 'sam@example.com' ) ),
		),
	),
);

$rows = array();

foreach ( $cases as $key => $case ) {
	$model = Model::from_attributes( $case['attrs'] );
	$vcf   = VCard::build( $model );
	$file  = 'contact-' . $key . '.vcf';

	// No byte-order mark, exactly as the download button writes it. A leading
	// BOM makes a strict reader see the first token as "<FEFF>BEGIN" instead of
	// "BEGIN" and reject the file outright — Windows Contacts does this.
	file_put_contents( $out . '/' . $file, $vcf );

	$compact = VCard::build( $model, array( 'compact' => true ) );
	$qr      = QR::svg(
		$compact,
		array(
			'size'  => 220,
			'title' => 'Scan to save ' . $model['identity']['name'],
		)
	);

	$rows[] = array(
		'label'   => $case['label'],
		'why'     => $case['why'],
		'file'    => $file,
		'vcf'     => $vcf,
		'bytes'   => strlen( $vcf ),
		'compact' => $compact,
		'qr'      => is_wp_error( $qr ) ? '' : $qr,
		'schema'  => Schema::build( $model ),
	);

	printf( "  %-10s %-36s %5d B vcf   %s\n", $key, $case['label'], strlen( $vcf ), $file );
}

// A URL code too, since that is the other encoding mode.
$url_qr = QR::svg(
	'https://bplugins.com/products/business-card-block/',
	array( 'size' => 220, 'title' => 'Scan to open the plugin page' )
);

$css = '
:root { color-scheme: light dark; --fg:#18151f; --bg:#fbfafc; --mut:#6b6579; --ru:#e2ddec; --sf:#fff; --ac:#4527a4; --on:#fff; }
@media (prefers-color-scheme:dark){ :root{ --fg:#ece9f3; --bg:#141119; --mut:#948da5; --ru:#322b41; --sf:#1c1826; --ac:#b8a2ee; --on:#1a1425; } }
*{box-sizing:border-box}
body{margin:0;padding:32px 20px 80px;background:var(--bg);color:var(--fg);
 font:16px/1.6 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:940px;margin:0 auto}
h1{font-size:1.9rem;margin:0 0 6px;letter-spacing:-.02em}
.sub{color:var(--mut);margin:0 0 28px;max-width:64ch}
h2{font-size:1.15rem;margin:0 0 4px;letter-spacing:-.01em}
.why{color:var(--mut);font-size:14px;margin:0 0 16px;max-width:72ch}
.case{background:var(--sf);border:1px solid var(--ru);border-radius:12px;padding:22px;margin:0 0 20px}
.grid{display:grid;grid-template-columns:250px minmax(0,1fr);gap:24px;align-items:start}
@media(max-width:660px){.grid{grid-template-columns:1fr}}
.qr{background:#fff;padding:12px;border-radius:10px;border:1px solid var(--ru);line-height:0}
.qr svg{display:block;width:100%;height:auto}
pre{margin:0;padding:14px;background:var(--bg);border:1px solid var(--ru);border-radius:8px;
 font:12.5px/1.55 "IBM Plex Mono",ui-monospace,monospace;overflow-x:auto;white-space:pre;max-height:340px}
.dl{display:inline-flex;align-items:center;gap:8px;margin:14px 0 0;padding:9px 16px;border-radius:8px;
 background:var(--ac);color:var(--on);text-decoration:none;font-size:14px;font-weight:600}
.meta{font:12px/1.5 "IBM Plex Mono",ui-monospace,monospace;color:var(--mut);margin:10px 0 0}
ol{max-width:72ch}li{margin-bottom:8px}
.check{background:var(--sf);border:1px solid var(--ru);border-left:3px solid var(--ac);
 border-radius:0 12px 12px 0;padding:20px 24px;margin:0 0 32px}
code{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.88em;background:var(--bg);
 border:1px solid var(--ru);border-radius:4px;padding:.1em .35em}
';

$semi  = '\\' . ';';
$comma = '\\' . ',';

$html  = "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">\n";
$html .= "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n";
$html .= "<title>Business Card Block — manual QR and vCard checks</title>\n";
$html .= '<style>' . $css . "</style>\n</head><body><div class=\"wrap\">\n";
$html .= "<h1>Manual QR &amp; vCard checks</h1>\n";
$html .= "<p class=\"sub\">Generated by <code>php tests/manual/generate.php</code> from the same <code>includes/Card/</code> code the plugin runs, so what you test here is what ships. Scan the codes with a phone camera; open the <code>.vcf</code> files in a contacts app.</p>\n";

$html .= "<div class=\"check\"><h2>What to check</h2><ol>\n";
$html .= "<li><strong>Scan each QR with a phone camera.</strong> It should offer to create a contact — not open a browser, not show raw text. Confirm the name, phone and email are right.</li>\n";
$html .= "<li><strong>Open each .vcf in iOS Contacts, Google Contacts and Outlook.</strong> Check the name splits into first/last correctly, the address lands in the address field as one line, and no field shows a stray <code>" . esc_html( $semi ) . "</code> or <code>" . esc_html( $comma ) . "</code>.</li>\n";
$html .= "<li><strong>On the accents case</strong>, confirm every accented and CJK glyph survives, and that the long address was not cut mid-character.</li>\n";
$html .= "<li><strong>On the minimal case</strong>, confirm Contacts shows no empty company or job-title rows.</li>\n";
$html .= "<li><strong>On the messaging case</strong>, confirm the file still imports cleanly with five extension fields present.</li>\n";
$html .= "<li><strong>Scan the URL code</strong> at the bottom to confirm the other encoding mode works.</li>\n";
$html .= "</ol></div>\n";

foreach ( $rows as $r ) {
	$html .= "<div class=\"case\">\n<h2>" . esc_html( $r['label'] ) . "</h2>\n";
	$html .= "<p class=\"why\">" . esc_html( $r['why'] ) . "</p>\n<div class=\"grid\">\n<div>\n";
	$html .= "<div class=\"qr\">" . $r['qr'] . "</div>\n";
	$html .= "<a class=\"dl\" href=\"" . esc_attr( $r['file'] ) . "\" download>Open " . esc_html( $r['file'] ) . "</a>\n";
	$html .= "<p class=\"meta\">vcf " . $r['bytes'] . " B &middot; qr payload " . strlen( $r['compact'] ) . " B</p>\n";
	$html .= "</div>\n<div>\n<pre>" . esc_html( str_replace( "\r\n", "\n", $r['vcf'] ) ) . "</pre>\n";

	if ( $r['schema'] ) {
		$html .= "<p class=\"meta\">JSON-LD this card would emit:</p>\n";
		$html .= '<pre>' . esc_html( json_encode( $r['schema'], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) ) . "</pre>\n";
	}

	$html .= "</div>\n</div>\n</div>\n";
}

$html .= "<div class=\"case\">\n<h2>URL mode</h2>\n";
$html .= "<p class=\"why\">The other QR source. Scanning this should open the plugin page rather than create a contact.</p>\n";
$html .= "<div class=\"qr\" style=\"max-width:244px\">" . ( is_wp_error( $url_qr ) ? '' : $url_qr ) . "</div>\n</div>\n";
$html .= "</div></body></html>\n";

file_put_contents( $out . '/index.html', $html );

echo "\n  wrote tests/manual/index.html (" . number_format( strlen( $html ) ) . " bytes)\n";
echo "  Open it in a browser, scan the codes, and open the .vcf files.\n";
