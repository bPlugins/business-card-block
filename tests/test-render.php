<?php
/**
 * End-to-end test of Render::card — the exact markup a visitor receives.
 */

define( 'ABSPATH', __DIR__ );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'WEEK_IN_SECONDS', 604800 );

$GLOBALS['uid']        = 0;
$GLOBALS['transients'] = array();
$GLOBALS['enqueued']   = array();

function __( $t, $d = null ) { return $t; }
function esc_attr( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function esc_html( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function absint( $n ) { return abs( (int) $n ); }
function wp_unique_id( $p = '' ) { return $p . ( ++$GLOBALS['uid'] ); }
function wp_json_encode( $d, $f = 0 ) { return json_encode( $d, $f ); }
function sanitize_text_field( $t ) { $t = strip_tags( (string) $t ); return trim( preg_replace( '/[\r\n\t ]+/', ' ', $t ) ); }
function wp_strip_all_tags( $t, $br = false ) { return strip_tags( (string) $t ); }
function sanitize_file_name( $n ) { return preg_replace( '/[^A-Za-z0-9._-]/', '-', (string) $n ); }
function is_email( $e ) { return (bool) filter_var( $e, FILTER_VALIDATE_EMAIL ); }
function is_wp_error( $t ) { return $t instanceof WP_Error; }
function home_url( $p = '/' ) { return 'https://example.test' . $p; }
function get_the_ID() { return 0; }
function get_permalink( $id ) { return false; }
function current_user_can( $cap, $o = null ) { return false; }
function wp_enqueue_style( $h ) { $GLOBALS['enqueued'][] = $h; }
function get_block_wrapper_attributes() { return 'class="wp-block-business-card"'; }
function get_transient( $k ) { return isset( $GLOBALS['transients'][ $k ] ) ? $GLOBALS['transients'][ $k ] : false; }
function set_transient( $k, $v, $e ) { $GLOBALS['transients'][ $k ] = $v; return true; }
function esc_url_raw( $url, $protocols = null ) {
	$url = trim( (string) $url );
	if ( '' === $url ) { return ''; }
	$url = str_replace( array( ' ', '"', "'", '<', '>' ), array( '%20', '%22', '%27', '%3C', '%3E' ), $url );
	if ( preg_match( '#^([a-z][a-z0-9+.-]*):#i', $url, $m ) ) {
		if ( $protocols && ! in_array( strtolower( $m[1] ), $protocols, true ) ) { return ''; }
	}
	return $url;
}
class WP_Error {
	public $code; public $message;
	function __construct( $c = '', $m = '', $d = null ) { $this->code = $c; $this->message = $m; }
}

$dir = dirname( __DIR__ ) . '/includes/Card/';
foreach ( array( 'Contacts', 'Model', 'VCard', 'QR', 'Schema', 'Render' ) as $c ) {
	require_once $dir . $c . '.php';
}

$pass = 0; $fail = 0;
function ok( $c, $l, $x = '' ) {
	global $pass, $fail;
	if ( $c ) { $pass++; echo "  PASS  $l\n"; } else { $fail++; echo "  FAIL  $l" . ( $x ? "  --> $x" : '' ) . "\n"; }
}

$attrs = array(
	'name'         => 'Jane Q. Doe',
	'title'        => 'Head of Engineering',
	'theme'        => 'minimal_qr',
	'businessCard' => array( 'company' => 'Acme Ltd', 'isDownloadBtn' => true, 'downloadLabel' => 'Save Contact' ),
	'qr'           => array( 'enable' => true, 'source' => 'vcard', 'size' => 160, 'caption' => 'Scan me' ),
	'contacts'     => array(
		array( 'type' => 'phone',    'text' => '+1 555 010 9999', 'icon' => array( 'svg' => '<svg/>' ) ),
		array( 'type' => 'email',    'text' => 'jane@example.com', 'icon' => array( 'class' => 'fas fa-envelope' ) ),
		array( 'type' => 'whatsapp', 'text' => '+15550109999',    'icon' => array( 'svg' => '<svg/>' ) ),
		array( 'type' => 'wechat',   'text' => 'jane-wx',         'icon' => array( 'svg' => '<svg/>' ) ),
	),
);

echo "\n=== FULL RENDER OUTPUT (truncated) ===\n";
$t0   = microtime( true );
$html = \BusinessCardBlock\Card\Render::card( $attrs );
$t1   = microtime( true );
echo substr( preg_replace( '/(<path[^>]*d=")[^"]{80,}"/', '$1...TRUNCATED..."', $html ), 0, 1500 ) . "\n...\n";
printf( "  first render: %.1f ms\n", ( $t1 - $t0 ) * 1000 );

echo "\n=== STRUCTURE ===\n";
ok( 0 === strpos( $html, '<script type="application/ld+json">' ), 'JSON-LD comes first, before the mount div' );
ok( 1 === substr_count( $html, 'application/ld+json' ), 'exactly one JSON-LD block per card' );
ok( false !== strpos( $html, 'class="wp-block-business-card"' ), 'wrapper class preserved' );
ok( false !== strpos( $html, 'data-attributes=' ), 'data-attributes preserved for hydration' );
ok( false === strpos( $html, 'data-bcbIsPremium=' ), 'no licence flag in the markup' );
ok( false !== strpos( $html, '<script type="application/json" class="bcb-card-payload">' ), 'payload script present' );
ok( false !== strpos( $html, 'id="bcbBusinessCard-1"' ), 'unique DOM id applied' );
ok( in_array( 'business-card-block-font-awesome', $GLOBALS['enqueued'], true ), 'icon font enqueued only because a row uses an icon class' );

preg_match( '#<script type="application/ld\+json">(.*?)</script>#s', $html, $m );
$ld = json_decode( $m[1], true );
ok( is_array( $ld ), 'JSON-LD parses' );
ok( 'Person' === $ld['@type'], 'schema type Person' );
ok( 'Acme Ltd' === $ld['worksFor']['name'], 'worksFor present' );
ok( 'jane@example.com' === $ld['email'], 'email in schema' );

preg_match( '#<script type="application/json" class="bcb-card-payload">(.*?)</script>#s', $html, $m2 );
$payload = json_decode( $m2[1], true );
ok( is_array( $payload ), 'payload parses as JSON' );
ok( 4 === count( $payload['contacts'] ), 'one resolved entry per contact row' );
ok( 'tel:+15550109999' === $payload['contacts'][0]['href'], 'phone resolved to tel:', $payload['contacts'][0]['href'] );
ok( 'mailto:jane@example.com' === $payload['contacts'][1]['href'], 'email resolved to mailto:' );
ok( 'https://wa.me/15550109999' === $payload['contacts'][2]['href'], 'whatsapp resolved' );
ok( '' === $payload['contacts'][3]['href'] && true === $payload['contacts'][3]['copyable'], 'wechat is copyable, not linked' );
ok( true === $payload['links'], 'contact links enabled by default' );
ok( ! empty( $payload['vcard']['text'] ), 'vCard text in payload' );
ok( 'Jane-Q.-Doe.vcf' === $payload['vcard']['filename'], 'vCard filename' );
ok( ! empty( $payload['qr']['svg'] ), 'QR SVG in payload' );
ok( 'Scan me' === $payload['qr']['caption'], 'QR caption carried through' );
ok( false !== strpos( $payload['qr']['svg'], 'role="img"' ), 'QR is an accessible image' );
ok( false !== strpos( $payload['qr']['svg'], 'viewBox' ), 'QR scales responsively' );

echo "\n=== SIZE BUDGET ===\n";
printf( "  total markup:      %6d bytes\n", strlen( $html ) );
printf( "  of which QR SVG:   %6d bytes\n", strlen( $payload['qr']['svg'] ) );
printf( "  gzipped total:     %6d bytes\n", strlen( gzencode( $html, 6 ) ) );

echo "\n=== CACHING ===\n";
$GLOBALS['uid'] = 0;
$t2 = microtime( true );
\BusinessCardBlock\Card\Render::card( $attrs );
$t3 = microtime( true );
printf( "  second render: %.2f ms (memoised)\n", ( $t3 - $t2 ) * 1000 );
ok( ( $t3 - $t2 ) < ( $t1 - $t0 ), 'second render is faster than the first' );
ok( count( $GLOBALS['transients'] ) >= 1, 'QR cached in a transient' );

echo "\n=== FEATURE TOGGLES ===\n";
$off = $attrs;
$off['qr']['enable']    = false;
$off['schemaEnabled']   = false;
$off['businessCard']['isDownloadBtn'] = false;
$GLOBALS['uid'] = 0;
$html2 = \BusinessCardBlock\Card\Render::card( $off );
ok( false === strpos( $html2, 'ld+json' ), 'schema omitted when disabled' );
$p2 = json_decode( preg_replace( '#.*<script type="application/json" class="bcb-card-payload">(.*?)</script>.*#s', '$1', $html2 ), true );
ok( ! isset( $p2['qr'] ), 'no QR in payload when disabled' );
ok( ! isset( $p2['vcard'] ), 'no vCard in payload when download is off' );
printf( "  markup with everything off: %d bytes (vs %d with all on)\n", strlen( $html2 ), strlen( $html ) );

echo "\n=== EMPTY / HOSTILE INPUT ===\n";
$GLOBALS['uid'] = 0;
$empty = \BusinessCardBlock\Card\Render::card( array() );
ok( false === strpos( $empty, 'ld+json' ), 'empty card emits no schema' );
ok( false !== strpos( $empty, 'wp-block-business-card' ), 'empty card still renders a mount point' );

$GLOBALS['uid'] = 0;
$hostile = \BusinessCardBlock\Card\Render::card( array(
	'name'     => '</script><script>alert(1)</script>',
	'qr'       => array( 'enable' => true, 'source' => 'custom', 'custom' => 'javascript:alert(1)' ),
	'contacts' => array( array( 'type' => 'website', 'text' => 'javascript:alert(1)' ) ),
) );
// Only the payload script is emitted here (the hostile card has no schema-worthy
// data), so one closing tag is correct — what matters is that none came from input.
$scriptTags = substr_count( strtolower( $hostile ), '</script>' );
ok( $scriptTags <= 2, "no script breakout: $scriptTags closing tag(s), all ours" );
ok( false === strpos( $hostile, '</script><script>alert' ), 'injected script tags never survive' );

// javascript: may appear inside the escaped data-attributes blob as inert text,
// but must never be usable as a link target.
preg_match( '#<script type="application/json" class="bcb-card-payload">(.*?)</script>#s', $hostile, $hm );
$hp = json_decode( $hm[1], true );
$hrefs = array_map( function ( $c ) { return $c['href']; }, $hp['contacts'] );
ok( '' === implode( '', $hrefs ), 'javascript: contact resolves to no href', implode( '|', $hrefs ) );
ok( ! isset( $hp['qr'] ), 'javascript: custom QR URL is rejected, no QR emitted' );
// javascript: survives only as inert display text (inside the escaped
// data-attributes blob and an aria-label). What matters is that it is never a
// link target or a resource URL.
ok( ! preg_match( '#(href|src|action|formaction)\s*=\s*["\']?\s*javascript:#i', $hostile ), 'javascript: is never used as a link or resource target' );
ok( ! preg_match( '#\son[a-z]+\s*=#i', str_replace( 'data-attributes=', '', preg_replace( '#data-attributes="[^"]*"#', '', $hostile ) ) ), 'no inline event handler attributes in the markup' );

echo "\n========================================\n";
echo "  PASSED: $pass    FAILED: $fail\n";
echo "========================================\n";
exit( $fail > 0 ? 1 : 0 );
