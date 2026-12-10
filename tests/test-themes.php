<?php
/**
 * Nothing is locked.
 *
 * WordPress.org closed the plugin on 4 Dec 2026 because Themes 4-8 were held
 * back until a licence was active (guideline 5). These tests pin the fix: with
 * no licence and no Pro code loaded, every design reaches the browser exactly
 * as it was saved, and the markup carries no licence flag or upgrade notice.
 */

define( 'ABSPATH', __DIR__ );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'WEEK_IN_SECONDS', 604800 );

$GLOBALS['uid']        = 0;
$GLOBALS['transients'] = array();
$GLOBALS['can_edit']   = false;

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
function esc_url_raw( $u, $p = null ) {
	$u = trim( (string) $u );
	if ( '' === $u ) { return ''; }
	if ( preg_match( '#^([a-z][a-z0-9+.-]*):#i', $u, $m ) && $p && ! in_array( strtolower( $m[1] ), $p, true ) ) { return ''; }
	return $u;
}
function current_user_can( $cap, $o = null ) { return ! empty( $GLOBALS['can_edit'] ); }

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

$card = function ( $theme ) {
	$GLOBALS['uid'] = 0;
	return \BusinessCardBlock\Card\Render::card( array(
		'theme'    => $theme,
		'name'     => 'Jane Doe',
		'contacts' => array( array( 'type' => 'email', 'text' => 'jane@example.com' ) ),
	) );
};

$themes = array( 'default', 'minimal_qr', 'theme1', 'theme2', 'theme3', 'theme4', 'theme5', 'theme6', 'theme7', 'theme8' );

echo "\n=== EVERY DESIGN RENDERS AS SAVED, WITHOUT A LICENCE ===\n";
ok( ! function_exists( 'business_card_block_pro_active' ) && ! function_exists( 'bcbIsPremium' ), 'the renderer needs no licence or Pro function' );
foreach ( $themes as $t ) {
	$html = $card( $t );
	ok( false !== strpos( $html, '&quot;theme&quot;:&quot;' . $t . '&quot;' ), sprintf( '%-11s reaches the browser unchanged', $t ) );
}

echo "\n=== NO LICENCE FLAG OR UPGRADE NOTICE IN THE MARKUP ===\n";
foreach ( array( false, true ) as $can_edit ) {
	$GLOBALS['can_edit'] = $can_edit;
	$html = $card( 'theme5' );
	$who  = $can_edit ? 'editor' : 'visitor';
	ok( false === stripos( $html, 'premium' ), "$who: no premium flag" );
	ok( false === stripos( $html, 'licence' ) && false === stripos( $html, 'license' ), "$who: no licence wording" );
	ok( false === strpos( $html, 'notice' ), "$who: no downgrade notice in the payload" );
}

echo "\n=== NO LICENCE CHECK ANYWHERE IN THE FREE CODE ===\n";
$root = dirname( __DIR__ );
$scan = array();
foreach ( array( 'index.php', 'includes', 'src' ) as $p ) {
	$path = $root . '/' . $p;
	if ( is_file( $path ) ) {
		$scan[] = $path;
		continue;
	}
	$it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $path, FilesystemIterator::SKIP_DOTS ) );
	foreach ( $it as $file ) {
		$rel = str_replace( '\\', '/', substr( $file->getPathname(), strlen( $root ) + 1 ) );
		// Pro-only paths, which the WordPress.org build does not contain.
		if ( preg_match( '#^(includes/pro/|src/pro/|includes/rootPlugin/LicenseActivation\.php$|src/blocks/[a-z-]+-card/)#', $rel ) ) {
			continue;
		}
		if ( preg_match( '/\.(php|js)$/', $rel ) ) {
			$scan[] = $file->getPathname();
		}
	}
}
$hits = array();
foreach ( $scan as $file ) {
	$text = file_get_contents( $file );
	if ( preg_match( '/can_use_premium_code|is__premium_only|is_paying\(|bcbIsPremium|licenseActiveNonce|bPlLicenseActivation|BControlPro/', $text, $m ) ) {
		$hits[] = basename( $file ) . ': ' . $m[0];
	}
}
ok( count( $scan ) > 50, sprintf( 'scanned %d free source files', count( $scan ) ) );
ok( empty( $hits ), 'no licence check, Pro gate or licence screen in free code', implode( ', ', $hits ) );

echo "\n========================================\n";
echo "  PASSED: $pass    FAILED: $fail\n";
echo "========================================\n";
exit( $fail > 0 ? 1 : 0 );
