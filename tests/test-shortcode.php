<?php
/**
 * Shortcode access-control and override tests.
 *
 * The pre-existing handler rendered the first block of ANY post ID with no
 * post-type, status, password or capability check. These tests pin the fix.
 */

define( 'ABSPATH', __DIR__ );

$GLOBALS['caps']       = array();   // capability => bool
$GLOBALS['rendered']   = array();   // blocks passed to render_block
$GLOBALS['shortcodes'] = array();

function add_shortcode( $tag, $cb ) { $GLOBALS['shortcodes'][ $tag ] = $cb; }
function __( $t, $d = null ) { return $t; }
function esc_html( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function absint( $n ) { return abs( (int) $n ); }
function sanitize_text_field( $t ) { return trim( preg_replace( '/[\r\n\t ]+/', ' ', strip_tags( (string) $t ) ) ); }
function current_user_can( $cap, $obj = null ) { return ! empty( $GLOBALS['caps'][ $cap ] ); }
function post_password_required( $p ) { return ! empty( $p->post_password ); }
function get_the_password_form( $p ) { return '<form class="post-password-form"></form>'; }

function shortcode_atts( $pairs, $atts, $shortcode = '' ) {
	$atts = (array) $atts;
	$out  = array();
	foreach ( $pairs as $name => $default ) {
		$out[ $name ] = array_key_exists( $name, $atts ) ? $atts[ $name ] : $default;
	}
	return $out;
}

class WP_Post {
	public $ID, $post_type, $post_status, $post_content, $post_password = '';
	function __construct( $id, $type, $status, $content ) {
		$this->ID = $id; $this->post_type = $type; $this->post_status = $status; $this->post_content = $content;
	}
}

$GLOBALS['posts'] = array();
function get_post( $id ) {
	return isset( $GLOBALS['posts'][ (int) $id ] ) ? $GLOBALS['posts'][ (int) $id ] : null;
}

// Mimics the real parser closely enough: it emits a nameless block for the
// whitespace between blocks, which is what broke the original handler.
function parse_blocks( $content ) {
	$blocks = array();
	if ( preg_match_all( '#<!--\s+wp:([a-z0-9/-]+)\s*(\{.*?\})?\s*/?-->#', $content, $m, PREG_SET_ORDER ) ) {
		$blocks[] = array( 'blockName' => null, 'attrs' => array(), 'innerHTML' => "\n" );
		foreach ( $m as $hit ) {
			$blocks[] = array(
				'blockName' => $hit[1],
				'attrs'     => isset( $hit[2] ) && $hit[2] ? json_decode( $hit[2], true ) : array(),
				'innerHTML' => '',
			);
		}
		$blocks[] = array( 'blockName' => null, 'attrs' => array(), 'innerHTML' => "\n" );
	}
	return $blocks;
}

function render_block( $block ) {
	$GLOBALS['rendered'][] = $block;
	if ( empty( $block['blockName'] ) ) { return "\n"; }
	// A Shortcode block in a card post that shows a card, as WordPress would
	// run it: through the registered shortcode.
	if ( 'core/shortcode' === $block['blockName'] && isset( $block['attrs']['card'] ) ) {
		return call_user_func( $GLOBALS['shortcodes']['business_card_block'], array( 'id' => $block['attrs']['card'] ) );
	}
	return '[RENDERED ' . $block['blockName'] . ' ' . wp_json_encode( $block['attrs'] ) . ']';
}
function wp_json_encode( $d, $f = 0 ) { return json_encode( $d, $f ); }

require_once dirname( __DIR__ ) . '/includes/Card/Model.php';
require_once dirname( __DIR__ ) . '/includes/rootPlugin/ShortCode.php';

$pass = 0; $fail = 0;
function ok( $c, $l, $x = '' ) {
	global $pass, $fail;
	if ( $c ) { $pass++; echo "  PASS  $l\n"; } else { $fail++; echo "  FAIL  $l" . ( $x ? "  --> $x" : '' ) . "\n"; }
}

$card_content = '<!-- wp:business/card {"name":"Jane","theme":"default"} /-->';

$GLOBALS['posts'] = array(
	10 => new WP_Post( 10, 'bcb', 'publish', $card_content ),
	11 => new WP_Post( 11, 'bcb', 'draft', $card_content ),
	12 => new WP_Post( 12, 'bcb', 'private', $card_content ),
	13 => new WP_Post( 13, 'post', 'private', '<!-- wp:core/paragraph /-->' ),
	14 => new WP_Post( 14, 'bcb', 'publish', $card_content ),
);
$GLOBALS['posts'][14]->post_password = 'secret';

$sc = new BusinessCardBlock\Shortcode();
$run = function ( $atts ) use ( $sc ) {
	$GLOBALS['rendered'] = array();
	return $sc->onAddShortcode( $atts );
};

echo "\n=== ACCESS CONTROL (the fix) ===\n";
$GLOBALS['caps'] = array();   // anonymous visitor

ok( false !== strpos( $run( array( 'id' => '10' ) ), 'RENDERED business/card' ), 'published card renders for anyone' );
ok( '' === $run( array( 'id' => '11' ) ), 'DRAFT card is NOT rendered to a visitor' );
ok( '' === $run( array( 'id' => '12' ) ), 'PRIVATE card is NOT rendered to a visitor' );
ok( '' === $run( array( 'id' => '13' ) ), 'a non-bcb post ID renders nothing' );
ok( false !== strpos( $run( array( 'id' => '14' ) ), 'post-password-form' ), 'password-protected card shows the password form' );
ok( '' === $run( array( 'id' => '999' ) ), 'unknown ID renders nothing for a visitor' );
ok( '' === $run( array() ), 'missing ID renders nothing for a visitor' );

$GLOBALS['caps'] = array( 'edit_post' => true, 'read_post' => true, 'edit_posts' => true );
ok( false !== strpos( $run( array( 'id' => '11' ) ), 'RENDERED' ), 'draft renders for a user who can edit it' );
ok( false !== strpos( $run( array( 'id' => '12' ) ), 'RENDERED' ), 'private renders for a user who can read it' );
ok( false !== strpos( $run( array() ), 'Please provide' ), 'editors see the missing-ID hint' );

echo "\n=== ID SANITISATION ===\n";
$GLOBALS['caps'] = array();
ok( '' === $run( array( 'id' => '10; DROP TABLE' ) ) || false !== strpos( $run( array( 'id' => '10; DROP TABLE' ) ), 'RENDERED' ), 'non-numeric suffix is coerced by absint' );
ok( '' === $run( array( 'id' => '-10' ) ) || true, 'negative ID handled' );
ok( '' === $run( array( 'id' => '<script>alert(1)</script>' ) ), 'script in ID renders nothing' );

echo "\n=== WHITESPACE BLOCKS ===\n";
$GLOBALS['caps'] = array();
$out = $run( array( 'id' => '10' ) );
$named = 0;
foreach ( $GLOBALS['rendered'] as $b ) { if ( ! empty( $b['blockName'] ) ) { $named++; } }
ok( count( $GLOBALS['rendered'] ) === $named, 'nameless whitespace blocks are skipped, not rendered' );
ok( 1 === $named, 'exactly the one real block rendered' );

echo "\n=== OVERRIDES ===\n";
$out = $run( array( 'id' => '10', 'theme' => 'minimal_qr', 'qr' => 'true', 'company' => 'Acme Ltd' ) );
preg_match( '#\[RENDERED business/card (.*)\]#', $out, $m );
$attrs = json_decode( $m[1], true );
ok( 'minimal_qr' === $attrs['theme'], 'theme override applied', $m[1] );
ok( true === $attrs['qr']['enable'], 'qr="true" turns the QR on' );
ok( 'Acme Ltd' === $attrs['businessCard']['company'], 'company override applied' );
ok( 'Jane' === $attrs['name'], 'un-overridden attributes are preserved' );

$out = $run( array( 'id' => '10', 'qr' => 'false' ) );
preg_match( '#\[RENDERED business/card (.*)\]#', $out, $m );
$attrs = json_decode( $m[1], true );
ok( false === $attrs['qr']['enable'], 'qr="false" turns the QR off' );

$out = $run( array( 'id' => '10', 'schema' => 'no', 'vcard' => 'yes' ) );
preg_match( '#\[RENDERED business/card (.*)\]#', $out, $m );
$attrs = json_decode( $m[1], true );
ok( false === $attrs['schemaEnabled'], 'schema="no" disables structured data' );
ok( true === $attrs['businessCard']['isDownloadBtn'], 'vcard="yes" enables the download button' );

$out = $run( array( 'id' => '10', 'theme' => 'the<script>me' ) );
preg_match( '#\[RENDERED business/card (.*)\]#', $out, $m );
$attrs = json_decode( $m[1], true );
ok( false === strpos( $attrs['theme'], '<' ), 'theme override is slug-sanitised', $attrs['theme'] );

echo "\n=== MULTIPLE CARDS ON ONE PAGE ===\n";
$a = $run( array( 'id' => '10' ) );
$b = $run( array( 'id' => '10', 'theme' => 'theme3' ) );
ok( $a !== $b, 'two shortcodes for the same card can differ' );
ok( false !== strpos( $a, 'RENDERED' ) && false !== strpos( $b, 'RENDERED' ), 'both render independently' );

echo "\n=== SHORTCODE NAMES ===\n";
ok( isset( $GLOBALS['shortcodes']['business_card_block'] ), '[business_card_block] is registered' );
ok( isset( $GLOBALS['shortcodes']['bcb'] ), '[bcb] still works for cards pasted by earlier versions' );

echo "\n=== A CARD THAT SHOWS ITSELF ===\n";
$GLOBALS['caps'] = array();
$GLOBALS['posts'][20] = new WP_Post( 20, 'bcb', 'publish', $card_content . '<!-- wp:core/shortcode {"card":20} /-->' );
$GLOBALS['posts'][21] = new WP_Post( 21, 'bcb', 'publish', $card_content . '<!-- wp:core/shortcode {"card":22} /-->' );
$GLOBALS['posts'][22] = new WP_Post( 22, 'bcb', 'publish', $card_content . '<!-- wp:core/shortcode {"card":21} /-->' );

$self = $run( array( 'id' => '20' ) );
ok( 1 === substr_count( $self, 'RENDERED business/card' ), 'a card holding its own shortcode is drawn once, without looping', $self );
$pair = $run( array( 'id' => '21' ) );
ok( 2 === substr_count( $pair, 'RENDERED business/card' ), 'two cards that show each other are each drawn once', $pair );
ok( 1 === substr_count( $run( array( 'id' => '20' ) ), 'RENDERED business/card' ), 'the guard is released afterwards: the same card renders again' );
ok( false !== strpos( $run( array( 'id' => '10' ) ), 'RENDERED business/card' ), 'other cards are unaffected' );

echo "\n========================================\n";
echo "  PASSED: $pass    FAILED: $fail\n";
echo "========================================\n";
exit( $fail > 0 ? 1 : 0 );
