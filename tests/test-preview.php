<?php
/**
 * Editor preview endpoint tests.
 *
 * The editor has no PHP, so it asks POST /business-card/v1/preview for the QR
 * image, the vCard text and the resolved contact links. That response shape is
 * the contract the block editor renders from — if it changes, the QR silently
 * disappears from the editor while the frontend keeps working. These tests pin
 * it.
 */

define( 'ABSPATH', __DIR__ );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'WEEK_IN_SECONDS', 604800 );

$GLOBALS['uid']        = 0;
$GLOBALS['transients'] = array();
$GLOBALS['caps']       = array( 'edit_posts' => true );
$GLOBALS['routes']     = array();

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
function get_block_wrapper_attributes() { return 'class="wp-block-business-card"'; }
function get_transient( $k ) { return isset( $GLOBALS['transients'][ $k ] ) ? $GLOBALS['transients'][ $k ] : false; }
function set_transient( $k, $v, $e ) { $GLOBALS['transients'][ $k ] = $v; return true; }
function add_action( $h, $cb ) {}
function current_user_can( $cap, $o = null ) { return ! empty( $GLOBALS['caps'][ $cap ] ); }
function rest_authorization_required_code() { return 401; }
function rest_ensure_response( $d ) { return $d; }
function register_rest_route( $ns, $route, $args ) { $GLOBALS['routes'][ $ns . $route ] = $args; }
function esc_url_raw( $u, $p = null ) {
	$u = trim( (string) $u );
	if ( '' === $u ) { return ''; }
	if ( preg_match( '#^([a-z][a-z0-9+.-]*):#i', $u, $m ) && $p && ! in_array( strtolower( $m[1] ), $p, true ) ) { return ''; }
	return $u;
}

class WP_Error {
	public $code; public $message; public $data;
	function __construct( $c = '', $m = '', $d = null ) { $this->code = $c; $this->message = $m; $this->data = $d; }
	function get_error_code() { return $this->code; }
}

class WP_REST_Server {
	const CREATABLE = 'POST';
}

class WP_REST_Request {
	private $params;
	function __construct( $params = array() ) { $this->params = $params; }
	function get_param( $k ) { return isset( $this->params[ $k ] ) ? $this->params[ $k ] : null; }
}

$dir = dirname( __DIR__ ) . '/includes/';
foreach ( array( 'Contacts', 'Model', 'VCard', 'QR', 'Schema', 'Render' ) as $c ) {
	require_once $dir . 'Card/' . $c . '.php';
}
require_once $dir . 'rootPlugin/Rest.php';

$pass = 0; $fail = 0;
function ok( $c, $l, $x = '' ) {
	global $pass, $fail;
	if ( $c ) { $pass++; echo "  PASS  $l\n"; } else { $fail++; echo "  FAIL  $l" . ( $x ? "  --> $x" : '' ) . "\n"; }
}

$rest = new BusinessCardBlock\Rest();

echo "\n=== ROUTE REGISTRATION ===\n";
$rest->register_routes();
$key = 'business-card/v1/preview';
ok( isset( $GLOBALS['routes'][ $key ] ), 'preview route is registered', implode( ',', array_keys( $GLOBALS['routes'] ) ) );
$route = $GLOBALS['routes'][ $key ];
ok( 'POST' === $route['methods'], 'route is POST' );
ok( is_callable( $route['permission_callback'] ), 'route has a permission callback' );
ok( ! empty( $route['args']['attributes']['required'] ), 'attributes is a required arg' );

echo "\n=== PERMISSIONS ===\n";
$GLOBALS['caps'] = array( 'edit_posts' => true );
ok( true === $rest->can_preview(), 'a user who can edit posts may preview' );
$GLOBALS['caps'] = array();
$denied = $rest->can_preview();
ok( is_wp_error( $denied ), 'anonymous request is refused' );
ok( 'business_card_block_forbidden' === $denied->get_error_code(), 'refusal uses the expected error code' );
$GLOBALS['caps'] = array( 'edit_posts' => true );

echo "\n=== RESPONSE SHAPE THE EDITOR RENDERS FROM ===\n";
$attrs = array(
	'name'         => 'Jane Q. Doe',
	'title'        => 'Head of Engineering',
	'businessCard' => array( 'company' => 'Acme Ltd', 'isDownloadBtn' => true ),
	'qr'           => array( 'enable' => true, 'source' => 'vcard', 'size' => 120, 'caption' => 'Scan me' ),
	'contacts'     => array(
		array( 'type' => 'phone',    'text' => '+1 555 010 9999' ),
		array( 'type' => 'email',    'text' => 'jane@example.com' ),
		array( 'type' => 'wechat',   'text' => 'jane-wx' ),
	),
);

$res = $rest->preview( new WP_REST_Request( array( 'attributes' => $attrs ) ) );

ok( is_array( $res ), 'response is an array' );
foreach ( array( 'contacts', 'vcard', 'qr', 'schema' ) as $k ) {
	ok( array_key_exists( $k, $res ), sprintf( 'response has a "%s" key', $k ) );
}

// This is the key the editor's CardQR reads. If it is missing or renamed, the
// QR vanishes from the editor while the frontend carries on working.
ok( is_array( $res['qr'] ), 'qr is an object when the QR is enabled' );
ok( ! empty( $res['qr']['svg'] ), 'qr.svg carries the encoded image' );
ok( 0 === strpos( $res['qr']['svg'], '<svg' ), 'qr.svg is SVG markup' );
ok( 'Scan me' === $res['qr']['caption'], 'qr.caption is passed through' );
ok( false !== strpos( $res['qr']['svg'], 'viewBox' ), 'qr.svg scales' );

ok( 3 === count( $res['contacts'] ), 'one resolved contact per row' );
ok( 'tel:+15550109999' === $res['contacts'][0]['href'], 'phone resolved for the editor', $res['contacts'][0]['href'] );
ok( 'mailto:jane@example.com' === $res['contacts'][1]['href'], 'email resolved for the editor' );
ok( true === $res['contacts'][2]['copyable'], 'wechat marked copyable for the editor' );

ok( is_array( $res['vcard'] ), 'vcard is an object when downloads are on' );
ok( ! empty( $res['vcard']['text'] ), 'vcard.text present' );
ok( 'Jane-Q.-Doe.vcf' === $res['vcard']['filename'], 'vcard.filename present' );

ok( is_array( $res['schema'] ) && 'Person' === $res['schema']['@type'], 'schema preview returned' );

echo "\n=== QR DISABLED ===\n";
$off = $attrs;
$off['qr']['enable'] = false;
$res2 = $rest->preview( new WP_REST_Request( array( 'attributes' => $off ) ) );
ok( null === $res2['qr'], 'qr is null when disabled, not an empty object' );
ok( ! empty( $res2['contacts'] ), 'contacts still resolved with the QR off' );

echo "\n=== QR SOURCES ===\n";
foreach ( array( 'vcard', 'url' ) as $src ) {
	$a = $attrs;
	$a['qr']['source'] = $src;
	$r = $rest->preview( new WP_REST_Request( array( 'attributes' => $a ) ) );
	ok( ! empty( $r['qr']['svg'] ), sprintf( 'source "%s" produces an image', $src ) );
}
$a = $attrs;
$a['qr']['source'] = 'custom';
$a['qr']['custom'] = 'https://example.com/card';
$r = $rest->preview( new WP_REST_Request( array( 'attributes' => $a ) ) );
ok( ! empty( $r['qr']['svg'] ), 'source "custom" produces an image' );

$a['qr']['custom'] = 'javascript:alert(1)';
$r = $rest->preview( new WP_REST_Request( array( 'attributes' => $a ) ) );
ok( empty( $r['qr']['svg'] ), 'a javascript: custom URL yields no image' );

echo "\n=== BAD INPUT ===\n";
$r = $rest->preview( new WP_REST_Request( array( 'attributes' => 'not-an-array' ) ) );
ok( is_array( $r ), 'a non-array attributes param still returns a response' );
ok( null === $r['qr'] && null === $r['vcard'], 'empty card yields null qr and vcard' );

$r = $rest->preview( new WP_REST_Request( array() ) );
ok( is_array( $r ), 'a missing attributes param does not fatal' );

echo "\n========================================\n";
echo "  PASSED: $pass    FAILED: $fail\n";
echo "========================================\n";
exit( $fail > 0 ? 1 : 0 );
