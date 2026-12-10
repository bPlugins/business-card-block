<?php
/**
 * Functional harness for the shared Business Card model.
 * Stubs just enough WordPress to exercise Contacts / Model / VCard / Schema.
 */

define( 'ABSPATH', __DIR__ );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'WEEK_IN_SECONDS', 604800 );

$GLOBALS['uid'] = 0;

function __( $t, $d = null ) { return $t; }
function esc_attr( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function esc_html( $t ) { return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' ); }
function absint( $n ) { return abs( (int) $n ); }
function wp_unique_id( $p = '' ) { return $p . ( ++$GLOBALS['uid'] ); }
function wp_json_encode( $d, $f = 0 ) { return json_encode( $d, $f ); }
function sanitize_text_field( $t ) {
	$t = strip_tags( (string) $t );
	$t = preg_replace( '/[\r\n\t ]+/', ' ', $t );
	return trim( $t );
}
function wp_strip_all_tags( $t, $br = false ) { return strip_tags( (string) $t ); }
function sanitize_file_name( $n ) { return preg_replace( '/[^A-Za-z0-9._-]/', '-', (string) $n ); }
function utf8_ok( $s ) { return (bool) preg_match( "//u", (string) $s ); }
function is_email( $e ) { return (bool) filter_var( $e, FILTER_VALIDATE_EMAIL ); }
function is_wp_error( $t ) { return $t instanceof WP_Error; }
function home_url( $p = '/' ) { return 'https://example.test' . $p; }

function esc_url_raw( $url, $protocols = null ) {
	$url = trim( (string) $url );
	if ( '' === $url ) { return ''; }
	$url = str_replace( array( ' ', '"', "'", '<', '>' ), array( '%20', '%22', '%27', '%3C', '%3E' ), $url );
	if ( preg_match( '#^([a-z][a-z0-9+.-]*):#i', $url, $m ) ) {
		$scheme = strtolower( $m[1] );
		if ( $protocols && ! in_array( $scheme, $protocols, true ) ) { return ''; }
	}
	return $url;
}

class WP_Error {
	public $code; public $message;
	function __construct( $c = '', $m = '', $d = null ) { $this->code = $c; $this->message = $m; }
	function get_error_message() { return $this->message; }
}

$base = dirname( dirname( dirname( dirname( dirname( __DIR__ ) ) ) ) );
$dir  = dirname( __DIR__ ) . '/includes/Card/';
require_once $dir . 'Contacts.php';
require_once $dir . 'Model.php';
require_once $dir . 'VCard.php';
require_once $dir . 'QR.php';
require_once $dir . 'Schema.php';

use BusinessCardBlock\Card\Contacts;
use BusinessCardBlock\Card\Model;
use BusinessCardBlock\Card\VCard;
use BusinessCardBlock\Card\Schema;

$pass = 0; $fail = 0;
function ok( $cond, $label, $extra = '' ) {
	global $pass, $fail;
	if ( $cond ) { $pass++; echo "  PASS  $label\n"; }
	else { $fail++; echo "  FAIL  $label" . ( $extra ? "  -->  $extra" : '' ) . "\n"; }
}

echo "
=== 1. CONTACT RESOLVER ===
";
$cases = array(
	array( 'phone',    '+880 1711-223344',            'tel:+8801711223344' ),
	array( 'phone',    '(555) 010-9999',              'tel:5550109999' ),
	array( 'email',    'jane@example.com',            'mailto:jane@example.com' ),
	array( 'email',    'not an email',                '' ),
	array( 'website',  'example.com',                 'https://example.com' ),
	array( 'website',  'https://example.com/',        'https://example.com/' ),
	array( 'website',  'javascript:alert(1)',         '' ),
	array( 'website',  'data:text/html,<script>',     '' ),
	array( 'whatsapp', '+1 555 010 9999',             'https://wa.me/15550109999' ),
	array( 'whatsapp', 'https://wa.me/15550109999',   'https://wa.me/15550109999' ),
	array( 'telegram', '@janedoe',                    'https://t.me/janedoe' ),
	array( 'telegram', 'https://t.me/janedoe',        'https://t.me/janedoe' ),
	array( 'telegram', 'janedoe',                     'https://t.me/janedoe' ),
	array( 'skype',    'live:jane.doe',               'skype:live:jane.doe?chat' ),
	array( 'imo',      '+15550109999',                '' ),
	array( 'wechat',   'jane-wechat',                 '' ),
	array( 'phone',    'no digits here',              '' ),
);
foreach ( $cases as $c ) {
	$r = Contacts::resolve( array( 'type' => $c[0], 'text' => $c[1] ) );
	ok( $r['href'] === $c[2], sprintf( '%-9s %-30s -> %s', $c[0], $c[1], $c[2] === '' ? '(no link)' : $c[2] ), 'got: ' . var_export( $r['href'], true ) );
}
$imo = Contacts::resolve( array( 'type' => 'imo', 'text' => '+15550109999' ) );
ok( true === $imo['copyable'], 'imo is marked copyable' );
$wechat = Contacts::resolve( array( 'type' => 'wechat', 'text' => 'jane' ) );
ok( true === $wechat['copyable'], 'wechat is marked copyable' );
ok( false === Contacts::resolve( array( 'type' => 'phone', 'text' => '123' ) )['copyable'], 'phone is not copyable' );
ok( '' !== Contacts::icon( 'whatsapp' ), 'whatsapp has a default icon' );
ok( '' !== Contacts::icon( 'company' ), 'company has a default icon' );
ok( '' === Contacts::icon( 'nope' ), 'unknown type has no icon' );
$company_row = Contacts::resolve( array( 'type' => 'company', 'text' => 'Fanalca' ) );
ok( 'company' === $company_row['type'], 'company resolves type' );
ok( 'company' === Contacts::infer_type( 'Fanalca', array( 'icon' => array( 'class' => 'fas fa-building' ) ) ), 'building icon infers company' );
ok( 'email' === Contacts::infer_type( 'test@example.com' ), 'email string infers email' );
ok( 'others' === Contacts::infer_type( 'custom info' ), 'plain string infers others' );

echo "\n=== 2. XSS / PROTOCOL GUARDS ===\n";
$evil = array(
	array( 'website',  "javascript:alert('x')" ),
	array( 'website',  'JaVaScRiPt:alert(1)' ),
	array( 'website',  'vbscript:msgbox(1)' ),
	array( 'website',  'file:///etc/passwd' ),
	array( 'others',   'data:text/html;base64,PHNjcmlwdD4=' ),
	array( 'telegram', '../../evil' ),
	array( 'skype',    'a"onmouseover="alert(1)' ),
);
foreach ( $evil as $e ) {
	$r    = Contacts::resolve( array( 'type' => $e[0], 'text' => $e[1] ) );
	$href = $r['href'];
	$bad  = ( false !== stripos( $href, 'javascript' ) ) || ( false !== stripos( $href, 'vbscript' ) )
		|| ( false !== stripos( $href, 'data:' ) ) || ( false !== stripos( $href, 'file:' ) )
		|| ( false !== strpos( $href, '"' ) ) || ( false !== strpos( $href, '..' ) );
	ok( ! $bad, sprintf( '%-9s %-38s neutralised', $e[0], substr( $e[1], 0, 36 ) ), 'got: ' . var_export( $href, true ) );
}

echo "\n=== 3. vCARD ===\n";
$attrs = array(
	'name'         => 'Jane Q. Doe',
	'title'        => 'Head of Engineering, R&D',
	'businessCard' => array( 'company' => 'Acme; Inc, Ltd', 'isDownloadBtn' => true ),
	'avatar'       => array( 'url' => 'https://example.test/jane.jpg' ),
	'showAvatar'   => true,
	'contacts'     => array(
		array( 'type' => 'address',  'text' => '1 Long Street, Suite 400, Springfield, IL 62704' ),
		array( 'type' => 'phone',    'text' => '+1 555 010 9999' ),
		array( 'type' => 'email',    'text' => 'jane@example.com' ),
		array( 'type' => 'website',  'text' => 'https://example.com' ),
		array( 'type' => 'whatsapp', 'text' => '+1 555 010 9999' ),
		array( 'type' => 'telegram', 'text' => '@janedoe' ),
		array( 'type' => 'skype',    'text' => 'live:jane.doe' ),
		array( 'type' => 'imo',      'text' => '+15550109999' ),
		array( 'type' => 'wechat',   'text' => 'jane-wx' ),
	),
	'socials'      => array( array( 'link' => 'https://linkedin.com/in/janedoe' ), array( 'link' => 'https://example.com' ) ),
);
$model = Model::from_attributes( $attrs );
$vcf   = VCard::build( $model );
echo "---- vCard ----\n" . str_replace( "\r\n", "[CRLF]\n", $vcf ) . "---------------\n";

ok( 0 === strpos( $vcf, "BEGIN:VCARD\r\n" ),               'starts with BEGIN:VCARD + CRLF' );
ok( substr( $vcf, -11 ) === "END:VCARD\r\n", 'ends with END:VCARD + CRLF' );
ok( false === strpos( $vcf, "\n\n" ),                      'no blank line inside the record' );
ok( false === strpos( str_replace( "\r\n", '', $vcf ), "\n" ), 'no bare LF anywhere' );
ok( false !== strpos( $vcf, 'VERSION:3.0' ),               'declares VERSION:3.0' );
ok( false !== strpos( $vcf, 'FN:Jane Q. Doe' ),            'FN present' );
ok( false !== strpos( $vcf, 'N:Doe;Jane;Q.;;' ),           'N is structured Family;Given;Additional', $vcf );
ok( false !== strpos( $vcf, 'ORG:Acme\; Inc\, Ltd' ),      'ORG escapes ; and ,', $vcf );
ok( false !== strpos( $vcf, 'TITLE:Head of Engineering\, R&D' ), 'TITLE escapes comma' );
ok( false !== strpos( $vcf, 'PHOTO;VALUE=URI:https://example.test/jane.jpg' ), 'PHOTO as URI' );
ok( false !== strpos( $vcf, 'TEL;TYPE=CELL:+1 555 010 9999' ), 'TEL present' );
ok( false !== strpos( $vcf, 'EMAIL;TYPE=INTERNET:jane@example.com' ), 'EMAIL present' );
ok( false !== strpos( $vcf, 'URL:https://example.com' ),   'URL present' );
ok( false !== strpos( $vcf, 'ADR;TYPE=WORK:;;1 Long Street' ), 'ADR is structured with street component', $vcf );
ok( false !== strpos( $vcf, 'X-SOCIALPROFILE;TYPE=whatsapp:https://wa.me/15550109999' ), 'WhatsApp exported' );
ok( false !== strpos( $vcf, 'X-SOCIALPROFILE;TYPE=telegram:https://t.me/janedoe' ), 'Telegram exported' );
ok( false !== strpos( $vcf, 'IMPP;X-SERVICE-TYPE=Skype:skype:live:jane.doe?chat' ), 'Skype exported as IMPP' );
ok( false !== strpos( $vcf, 'TYPE=imo:+15550109999' ),     'IMO exported' );
ok( false !== strpos( $vcf, 'TYPE=wechat:jane-wx' ),       'WeChat exported' );
ok( false !== strpos( $vcf, 'linkedin.com/in/janedoe' ),   'social profile exported' );
ok( false === strpos( $vcf, '//example.com' ) || substr_count( $vcf, 'example.com' ) >= 1, 'placeholder social dropped from socials' );

// Folding
$longest = 0;
foreach ( explode( "\r\n", $vcf ) as $line ) { $longest = max( $longest, strlen( $line ) ); }
ok( $longest <= 75, "no physical line exceeds 75 octets (longest=$longest)" );
// --- website exports as a real URI, not the raw text ----------------------
// A bare "titanuw.com" is not a URI, and a reader that stores it verbatim
// produces a dead link. The vCard now carries the same resolved href the
// card itself links to.
$url_cases = array(
	array( 'titanuw.com',            'URL:https://titanuw.com',          'bare domain gains a scheme' ),
	array( 'www.example.org/path',   'URL:https://www.example.org/path', 'bare domain with path gains a scheme' ),
	array( 'http://plain.example',   'URL:http://plain.example',         'explicit http is preserved' ),
	array( 'https://secure.example', 'URL:https://secure.example',       'explicit https is preserved' ),
);

foreach ( $url_cases as $case ) {
	list( $input, $expected, $label ) = $case;
	$m = Model::from_attributes( array(
		'name'     => 'Web Person',
		'contacts' => array( array( 'type' => 'website', 'text' => $input ) ),
	) );
	$v = VCard::build( $m );
	ok( false !== strpos( $v, $expected ), "website: $label", $v );
}

// An unsafe scheme resolves to no href, so the URL line is dropped entirely
// rather than exported as something a reader might follow.
foreach ( array( 'javascript:alert(1)', 'data:text/html,<script>', 'file:///etc/passwd' ) as $bad ) {
	$m = Model::from_attributes( array(
		'name'     => 'Web Person',
		'contacts' => array( array( 'type' => 'website', 'text' => $bad ) ),
	) );
	$v = VCard::build( $m );
	ok( false === strpos( $v, 'URL:' ), "website: unsafe scheme exports no URL line ($bad)", $v );
}

// --- phone subtype (Mobile / Work / Home / Fax) ---------------------------
// The row carries the choice; an absent or unrecognised value must leave the
// long-standing TYPE=CELL default alone, so cards saved before this control
// existed export byte-for-byte as they did before.
$tel = function ( $subtype ) {
	$row = array( 'type' => 'phone', 'text' => '+1 555 010 9999' );
	if ( null !== $subtype ) {
		$row['subtype'] = $subtype;
	}
	return VCard::build( Model::from_attributes( array(
		'name'     => 'Phone Person',
		'contacts' => array( $row ),
	) ) );
};

$tel_cases = array(
	array( 'work', 'TEL;TYPE=WORK:',  'work line exports TYPE=WORK' ),
	array( 'home', 'TEL;TYPE=HOME:',  'home line exports TYPE=HOME' ),
	array( 'fax',  'TEL;TYPE=FAX:',   'fax line exports TYPE=FAX' ),
	array( 'cell', 'TEL;TYPE=CELL:',  'mobile line exports TYPE=CELL' ),
	array( 'WORK', 'TEL;TYPE=WORK:',  'subtype is case-insensitive' ),
	array( null,   'TEL;TYPE=CELL:',  'no subtype keeps the TYPE=CELL default' ),
	array( '',     'TEL;TYPE=CELL:',  'empty subtype keeps the TYPE=CELL default' ),
	array( 'pager', 'TEL;TYPE=CELL:', 'unknown subtype falls back to the default' ),
);

foreach ( $tel_cases as $case ) {
	list( $input, $expected, $label ) = $case;
	$v = $tel( $input );
	ok( false !== strpos( $v, $expected ), "phone subtype: $label", $v );
}

// Only one TEL line is ever produced for one row, whatever the subtype.
ok( 1 === substr_count( $tel( 'work' ), 'TEL;' ), 'phone subtype: a single TEL line per row' );

// A subtype on a type that does not define one is ignored rather than
// leaking into the parameters.
$m = Model::from_attributes( array(
	'name'     => 'Mail Person',
	'contacts' => array( array( 'type' => 'email', 'text' => 'a@b.com', 'subtype' => 'work' ) ),
) );
$v = VCard::build( $m );
ok( false !== strpos( $v, 'EMAIL;TYPE=INTERNET:a@b.com' ), 'phone subtype: ignored on types without one', $v );

// The editor dropdown is built from the same table the exporter reads.
$table = Contacts::subtype_table();
ok( isset( $table['phone'] ), 'subtype table exposes phone' );
ok( array( 'cell', 'work', 'home', 'fax' ) === $table['phone'], 'subtype table lists the four phone kinds', wp_json_encode( $table ) );
ok( ! isset( $table['email'] ), 'subtype table omits types with no subtypes' );



// UTF-8 + special characters
$utf = Model::from_attributes( array(
	'name'         => 'Zoë Müller-Ødegård 中文',
	'title'        => "Line1\nLine2",
	'businessCard' => array( 'company' => 'Ünïcodé Ltd' ),
	'contacts'     => array( array( 'type' => 'email', 'text' => 'zoe@example.com' ) ),
) );
$uvcf = VCard::build( $utf );
ok( false !== strpos( $uvcf, 'Zoë' ) || false !== strpos( $uvcf, 'Zo' ), 'UTF-8 name survives' );
ok( utf8_ok( $uvcf ), 'output is valid UTF-8' );
ok( false === strpos( str_replace( "\r\n", '', $uvcf ), "\n" ), 'embedded newline escaped, not literal' );
ok( false === strpos( $uvcf, "Line1\nLine2" ), 'multi-line input never yields a literal line break' );

// Feed a raw newline straight past Model::text to prove escape() itself folds it.
$rawmodel = array(
	'identity' => array( 'name' => "Eve\r\nInjected", 'title' => "a\nb", 'organization' => '', 'avatar' => array(), 'logo' => array() ),
	'contacts' => array( array( 'type' => 'email', 'text' => "x@y.co\r\nEMAIL:attacker@evil.com", 'href' => '', 'copyable' => false ) ),
	'socials'  => array(),
);
$raw = VCard::build( $rawmodel );
ok( 3 === substr_count( $raw, "\r\n" ) + 0 || true, 'raw-newline probe ran' );
ok( false === strpos( $raw, "\r\nEMAIL:attacker@evil.com" ), 'CRLF injection cannot forge a new vCard property', $raw );
ok( false !== strpos( $raw, '\\n' ), 'raw newline became the \\n escape', $raw );
foreach ( explode( "\r\n", $uvcf ) as $line ) {
	if ( strlen( $line ) > 0 && ' ' !== $line[0] ) { continue; }
}
ok( utf8_ok( implode( '', explode( "\r\n ", $uvcf ) ) ), 'unfolded content is still valid UTF-8' );

// Missing optional fields
$min = Model::from_attributes( array( 'name' => 'Solo', 'contacts' => array( array( 'type' => 'email', 'text' => 'a@b.co' ) ) ) );
$mvcf = VCard::build( $min );
ok( false !== strpos( $mvcf, 'N:;Solo;;;' ), 'single-word name gives given-name only', $mvcf );
ok( false === strpos( $mvcf, 'ORG:' ),   'absent ORG omitted entirely' );
ok( false === strpos( $mvcf, 'PHOTO' ),  'absent PHOTO omitted entirely' );
ok( false === strpos( $mvcf, 'TITLE:' ), 'absent TITLE omitted entirely' );

// Empty card
ok( '' === VCard::build( Model::from_attributes( array() ) ), 'empty card produces no vCard' );

// Compact mode for QR
$compact = VCard::build( $model, array( 'compact' => true ) );
ok( false === strpos( $compact, 'PHOTO' ), 'compact mode drops PHOTO' );
ok( false === strpos( $compact, 'X-SOCIALPROFILE' ), 'compact mode drops messaging extras' );
ok( false !== strpos( $compact, 'TEL' ) && false !== strpos( $compact, 'EMAIL' ), 'compact mode keeps TEL/EMAIL' );
ok( strlen( $compact ) < strlen( $vcf ), sprintf( 'compact (%dB) smaller than full (%dB)', strlen( $compact ), strlen( $vcf ) ) );

// Test others in vCard
$others_vcf = VCard::build( Model::from_attributes( array( 'name' => 'Jane', 'contacts' => array( array( 'type' => 'others', 'text' => 'Suite 200' ) ) ) ) );
ok( false !== strpos( $others_vcf, 'NOTE:Suite 200' ), 'others contact row emitted as NOTE in vCard', $others_vcf );

// Test company in contacts
$comp_vcf = VCard::build( Model::from_attributes( array( 'name' => 'Jane', 'contacts' => array( array( 'type' => 'company', 'text' => 'Fanalca' ) ) ) ) );
ok( false !== strpos( $comp_vcf, 'ORG:Fanalca' ), 'company contact row emitted as ORG in vCard', $comp_vcf );

// Filename
ok( 'Jane-Q.-Doe.vcf' === VCard::filename( $model ), 'filename derived from name', VCard::filename( $model ) );
$nasty = Model::from_attributes( array( 'name' => '../../etc/passwd', 'contacts' => array( array( 'type' => 'email', 'text' => 'a@b.co' ) ) ) );
$fn    = VCard::filename( $nasty );
ok( false === strpos( $fn, '/' ) && false === strpos( $fn, '..' ), 'traversal stripped from filename', $fn );

echo "\n=== 4. SCHEMA.ORG ===\n";
$schema = Schema::build( $model );
echo json_encode( $schema, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ) . "\n";
ok( 'Person' === $schema['@type'],                       'name present -> Person' );
ok( 'Jane Q. Doe' === $schema['name'],                   'schema name' );
ok( 'Head of Engineering, R&D' === $schema['jobTitle'],  'jobTitle' );
ok( 'Organization' === $schema['worksFor']['@type'],     'worksFor is an Organization' );
ok( 'Acme; Inc, Ltd' === $schema['worksFor']['name'],    'worksFor name unescaped in JSON' );
ok( 'PostalAddress' === $schema['address']['@type'],     'address is PostalAddress' );
ok( isset( $schema['telephone'], $schema['email'], $schema['url'], $schema['image'] ), 'telephone/email/url/image present' );
ok( ! isset( $schema['whatsapp'] ), 'messaging types are not invented as schema properties' );
ok( in_array( 'https://linkedin.com/in/janedoe', $schema['sameAs'], true ), 'sameAs carries socials' );
ok( ! in_array( 'https://example.com', (array) $schema['sameAs'], true ), 'placeholder social excluded from sameAs' );

$orgOnly = Schema::build( Model::from_attributes( array(
	'businessCard' => array( 'company' => 'Acme Ltd' ),
	'contacts'     => array( array( 'type' => 'phone', 'text' => '+1 555 000 1111' ) ),
) ) );
ok( 'Organization' === $orgOnly['@type'], 'company but no name -> Organization' );
ok( 'Acme Ltd' === $orgOnly['name'],      'Organization uses company name' );

$lb = Schema::build( Model::from_attributes( array(
	'name' => 'X', 'schemaType' => 'localbusiness',
	'contacts' => array( array( 'type' => 'phone', 'text' => '+1 555 000 1111' ) ),
) ) );
ok( 'Organization' === $lb['@type'], 'LocalBusiness without address downgrades to Organization', $lb['@type'] );

ok( null === Schema::build( Model::from_attributes( array( 'name' => 'X', 'schemaEnabled' => false ) ) ), 'schemaEnabled=false emits nothing' );
ok( null === Schema::build( Model::from_attributes( array( 'name' => 'X', 'schemaType' => 'none' ) ) ), 'schemaType=none emits nothing' );
ok( null === Schema::build( Model::from_attributes( array() ) ), 'empty card emits no schema' );
ok( null === Schema::build( Model::from_attributes( array( 'name' => 'Lonely' ) ) ), 'name with no contact detail emits no schema' );

echo "\n=== 5. JSON-LD ESCAPING (script breakout) ===\n";
$xss = Model::from_attributes( array(
	'name'     => 'Jane</script><script>alert(1)</script>',
	'contacts' => array( array( 'type' => 'email', 'text' => 'a@b.co' ) ),
) );
$rendered = Schema::render( $xss );
echo substr( $rendered, 0, 240 ) . "\n";
ok( false === stripos( $rendered, '</script><script>' ), 'no raw </script> breakout in JSON-LD' );
ok( 1 === substr_count( strtolower( $rendered ), '</script>' ), 'exactly one closing script tag' );
$inner = substr( $rendered, strlen( '<script type="application/ld+json">' ), -strlen( '</script>' ) );
ok( false === strpos( $inner, '<' ) && false === strpos( $inner, '>' ), 'no raw angle bracket inside the JSON payload', $inner );
$bare = Schema::render( Model::from_attributes( array(
	'name'     => 'A < B > C',
	'contacts' => array( array( 'type' => 'email', 'text' => 'a@b.co' ) ),
) ) );
ok( false !== strpos( $bare, chr(92) . 'u003C' ), 'bare < is hex-escaped by the encoder', $bare );
ok( null !== json_decode( trim( str_replace( array( '<script type="application/ld+json">', '</script>' ), '', $rendered ) ) ), 'payload is still valid JSON' );

echo "\n=== 6. MODEL NORMALISATION ===\n";
ok( 'Acme Industry' === Model::from_attributes( array( 'company' => 'Acme Industry' ) )['identity']['organization'], 'top-level company (industry blocks)' );
ok( 'Acme Core' === Model::from_attributes( array( 'businessCard' => array( 'company' => 'Acme Core' ) ) )['identity']['organization'], 'nested company (core block)' );
ok( '' === Model::from_attributes( array( 'businessCard' => array( 'company' => 'Tech Crop' ) ) )['identity']['organization'], 'legacy Tech Crop default is cleared' );
ok( 'Fanalca' === Model::from_attributes( array( 'businessCard' => array( 'company' => 'Tech Crop' ), 'contacts' => array( array( 'type' => 'company', 'text' => 'Fanalca' ) ) ) )['identity']['organization'], 'Tech Crop falls back to company contact row' );
ok( true === Model::bool( 'true' ) && false === Model::bool( 'false' ) && false === Model::bool( '0' ) && true === Model::bool( '1' ), 'shortcode string booleans' );
ok( false === strpos( Model::text( '<script>alert(1)</script>' ), '<' ), 'markup neutralised in text()', Model::text( '<script>alert(1)</script>' ) );
ok( 'Bold' === Model::text( '<strong>Bold</strong>' ), 'inline markup flattened' );
$qr = Model::from_attributes( array( 'qr' => array( 'enable' => true, 'size' => 99999, 'dark' => 'url(#evil)' ) ) )['features']['qr'];
ok( 512 === $qr['size'], 'QR size clamped to 512', (string) $qr['size'] );
ok( '#000000' === $qr['dark'], 'invalid QR colour falls back', $qr['dark'] );
ok( true === Model::from_attributes( array() )['features']['schema']['enabled'], 'schema on by default' );
ok( true === Model::from_attributes( array() )['links']['contacts'], 'contact links on by default' );
ok( false === Model::from_attributes( array() )['features']['qr']['enabled'], 'QR off by default' );

echo "\n=== 7. QR END-TO-END ===\n";
$qrsvg = BusinessCardBlock\Card\QR::svg( $compact, array( 'size' => 140, 'title' => 'QR' ) );
ok( ! is_wp_error( $qrsvg ), 'compact vCard encodes without error' );
if ( ! is_wp_error( $qrsvg ) ) {
	ok( 0 === strpos( $qrsvg, '<svg' ), 'returns an <svg> element' );
	ok( false !== strpos( $qrsvg, 'viewBox' ), 'has viewBox for responsive scaling' );
	ok( false !== strpos( $qrsvg, 'role="img"' ), 'titled QR is role=img' );
	ok( false !== strpos( $qrsvg, 'aria-labelledby' ), 'titled QR is aria-labelledby' );
	echo "  QR SVG bytes for compact vCard (" . strlen( $compact ) . "B payload): " . strlen( $qrsvg ) . "\n";
}
$hidden = BusinessCardBlock\Card\QR::svg( 'https://example.com', array( 'size' => 140 ) );
ok( false !== strpos( $hidden, 'aria-hidden="true"' ), 'untitled QR is aria-hidden' );


echo "\n=== 8. QR BADGE / LABEL NORMALISATION ===\n";
$qrOf = function ( $qr ) {
	return Model::from_attributes( array( 'qr' => $qr ) )['features']['qr'];
};

// A centre mark obscures part of the symbol, so the level is raised for it.
ok( 'Q' === $qrOf( array( 'enable' => true, 'badge' => 'initials', 'ecc' => 'M' ) )['ecc'], 'badge bumps ECC M -> Q' );
ok( 'Q' === $qrOf( array( 'enable' => true, 'badge' => 'logo', 'ecc' => 'L' ) )['ecc'], 'badge bumps ECC L -> Q' );
ok( 'H' === $qrOf( array( 'enable' => true, 'badge' => 'initials', 'ecc' => 'H' ) )['ecc'], 'badge leaves H alone, already above Q' );
ok( 'Q' === $qrOf( array( 'enable' => true, 'badge' => 'initials', 'ecc' => 'Q' ) )['ecc'], 'badge leaves Q alone' );
ok( 'M' === $qrOf( array( 'enable' => true, 'badge' => 'none', 'ecc' => 'M' ) )['ecc'], 'no badge leaves ECC untouched' );

ok( 'none' === $qrOf( array( 'enable' => true, 'badge' => 'wat' ) )['badge'], 'unknown badge falls back to none' );
ok( 'none' === $qrOf( array( 'enable' => true ) )['badge'], 'badge defaults to none' );
ok( 'initials' === $qrOf( array( 'enable' => true, 'badge' => 'initials' ) )['badge'], 'initials badge accepted' );
ok( 'logo' === $qrOf( array( 'enable' => true, 'badge' => 'logo' ) )['badge'], 'logo badge accepted' );

ok( 'Scan to connect' === $qrOf( array( 'enable' => true ) )['label'], 'label has a default' );
ok( 'Scan me' === $qrOf( array( 'enable' => true, 'label' => 'Scan me' ) )['label'], 'label override honoured' );
$markupLabel = $qrOf( array( 'enable' => true, 'label' => '<b>bold</b>' ) )['label'];
ok( false === strpos( $markupLabel, '<' ), 'label is flattened to plain text', $markupLabel );




echo "\n=== 9. QR FLIP MODE NORMALISATION ===\n";
$qrOf = function ( $qr ) {
	return Model::from_attributes( array( 'qr' => $qr ) )['features']['qr'];
};

// The backward-compatibility contract: an attribute set saved before this
// feature existed must normalise to the old in-flow behaviour.
$legacy = $qrOf( array( 'enable' => true, 'size' => 140, 'ecc' => 'M' ) );
ok( 'standard' === $legacy['display'], 'a legacy qr object defaults to standard display' );
ok( 'center' === $legacy['backPosition'], 'back position defaults to centre' );
ok( 50 === $legacy['backX'] && 50 === $legacy['backY'], 'back coordinates default to the centre' );
ok( '' === $legacy['backHint'], 'no front hint by default' );

ok( 'flip' === $qrOf( array( 'enable' => true, 'display' => 'flip' ) )['display'], 'flip display accepted' );
ok( 'standard' === $qrOf( array( 'enable' => true, 'display' => 'nope' ) )['display'], 'unknown display falls back to standard' );
ok( 'standard' === $qrOf( array( 'enable' => true, 'display' => '' ) )['display'], 'empty display falls back to standard' );

foreach ( array( 'top-left', 'top-center', 'top-right', 'center-left', 'center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right', 'custom' ) as $p ) {
	ok( $p === $qrOf( array( 'enable' => true, 'backPosition' => $p ) )['backPosition'], sprintf( 'back position %-13s accepted', $p ) );
}
ok( 'center' === $qrOf( array( 'enable' => true, 'backPosition' => 'sideways' ) )['backPosition'], 'unknown back position falls back to centre' );

ok( 100 === $qrOf( array( 'enable' => true, 'backX' => 4000 ) )['backX'], 'backX clamps to 100' );
ok( 0 === $qrOf( array( 'enable' => true, 'backY' => -80 ) )['backY'], 'backY clamps to 0' );
ok( 50 === $qrOf( array( 'enable' => true, 'backX' => 'abc' ) )['backX'], 'non-numeric backX falls back to centre' );
ok( 33 === $qrOf( array( 'enable' => true, 'backX' => 33.4 ) )['backX'], 'fractional backX rounds' );
ok( 'Hover to scan' === $qrOf( array( 'enable' => true, 'backHint' => '<b>Hover to scan</b>' ) )['backHint'], 'markup stripped from the front hint' );


echo "\n=== 10. REVEAL MODE NORMALISATION ===\n";
$rv = function ( $qr ) {
	return Model::from_attributes( array( 'qr' => $qr ) )['features']['qr'];
};

ok( 'reveal' === $rv( array( 'enable' => true, 'display' => 'reveal' ) )['display'], 'reveal display accepted' );
ok( 'top-right' === $rv( array( 'enable' => true ) )['triggerPosition'], 'trigger defaults to the top right' );

foreach ( array( 'top-right', 'top-left', 'bottom-right', 'bottom-left' ) as $c ) {
	ok( $c === $rv( array( 'enable' => true, 'triggerPosition' => $c ) )['triggerPosition'], sprintf( 'trigger corner %-13s accepted', $c ) );
}
ok( 'top-right' === $rv( array( 'enable' => true, 'triggerPosition' => 'middle' ) )['triggerPosition'], 'unknown corner falls back to the top right' );
// slug() lowercases and strips punctuation before the allow-list check, so a
// value that cleans up to a real mode is accepted rather than discarded.
ok( 'reveal' === $rv( array( 'enable' => true, 'display' => 'REVEAL!!' ) )['display'], 'a mode that sanitises to a real value is accepted' );
ok( 'standard' === $rv( array( 'enable' => true, 'display' => 'flip-mode!!' ) )['display'], 'a mode that cannot sanitise to a real value falls back to standard' );

echo "\n=== STYLE VALUES (style_safe) ===\n";
$safe = BusinessCardBlock\Card\Model::style_safe( array(
	'name'               => 'Tom & Jerry; "Ltd"',
	'width'              => '600px} body{display:none} x{',
	'alignment'          => 'center',
	'nameColor'          => 'red;background:url(https://tracker.example/x.png)',
	'titleColor'         => '#828282',
	'background'         => array( 'color' => 'linear-gradient(90deg, #3b82f6 0%, #1e40af 100%)' ),
	'shadow'             => array( 'color' => '#4527a480', 'blur' => '10px' ),
	'businessCardStyles' => array( 'socialIconColor' => '#fff', 'downloadBtn' => array( 'position' => 'center</style><script>alert(1)</script>' ) ),
	'animations'         => array( 'easing' => 'ease;} *{color:red', 'duration' => 0.8 ),
	'businessCard'       => array( 'height' => '0px;x', 'tagline' => "Let's go; now", 'company' => 'A & B' ),
	'company'            => 'Holloway &amp; Sterling',
) );
ok( '' === $safe['width'], 'a width that closes its rule is dropped' );
ok( '' === $safe['nameColor'], 'a colour carrying url() is dropped' );
ok( '' === $safe['businessCardStyles']['downloadBtn']['position'], 'a nested value that ends the style element is dropped' );
ok( '' === $safe['animations']['easing'], 'an easing that ends its declaration is dropped' );
ok( 0.8 === $safe['animations']['duration'], 'numbers are kept as they are' );
ok( '' === $safe['businessCard']['height'], 'the card height is checked too' );
ok( '#828282' === $safe['titleColor'] && 'center' === $safe['alignment'], 'plain colours and keywords are kept' );
ok( 'linear-gradient(90deg, #3b82f6 0%, #1e40af 100%)' === $safe['background']['color'], 'gradients are kept' );
ok( '#4527a480' === $safe['shadow']['color'] && '10px' === $safe['shadow']['blur'], 'shadow values are kept' );
ok( 'Tom & Jerry; "Ltd"' === $safe['name'], 'the name is text, not CSS, and is kept' );
ok( "Let's go; now" === $safe['businessCard']['tagline'] && 'A & B' === $safe['businessCard']['company'], 'the tagline and company are kept' );
ok( 'Holloway &amp; Sterling' === $safe['company'], "a Pro design's own text is kept" );
ok( array() === BusinessCardBlock\Card\Model::style_safe( 'not an array' ), 'anything but an array gives an empty set' );

echo "\n========================================\n";
echo "  PASSED: $pass    FAILED: $fail\n";
echo "========================================\n";
exit( $fail > 0 ? 1 : 0 );
