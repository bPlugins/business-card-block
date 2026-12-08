<?php
/**
 * Test runner for the shared Business Card model.
 *
 * These suites stub the handful of WordPress functions the model touches, so
 * they run against a bare PHP binary with no WordPress bootstrap and no
 * database:
 *
 *     php tests/run.php
 *
 * Exit code is non-zero if any assertion fails, so this drops straight into CI.
 *
 * @package BusinessCardBlock
 */

$suites = array(
	'model'     => __DIR__ . '/test-model.php',
	'render'    => __DIR__ . '/test-render.php',
	'shortcode' => __DIR__ . '/test-shortcode.php',
	'themes'    => __DIR__ . '/test-themes.php',
	'preview'   => __DIR__ . '/test-preview.php',
);

$php      = defined( 'PHP_BINARY' ) && PHP_BINARY ? PHP_BINARY : 'php';
$total    = 0;
$failures = 0;
$broken   = array();

foreach ( $suites as $name => $file ) {
	$cmd = escapeshellarg( $php ) . ' -d error_reporting=E_ALL -d display_errors=1 ' . escapeshellarg( $file ) . ' 2>&1';
	$out = shell_exec( $cmd );

	if ( preg_match( '/PASSED:\s*(\d+)\s+FAILED:\s*(\d+)/', (string) $out, $m ) ) {
		$total    += (int) $m[1];
		$failures += (int) $m[2];
		$status    = 0 === (int) $m[2] ? 'ok' : 'FAILED';
		printf( "  %-10s %3d passed, %d failed   %s\n", $name, (int) $m[1], (int) $m[2], $status );
	} else {
		$broken[] = $name;
		printf( "  %-10s did not report a result\n", $name );
	}

	// Surface anything PHP itself complained about; the model must run clean
	// under E_ALL.
	if ( preg_match_all( '/^(Warning|Deprecated|Notice|Fatal error):.*$/m', (string) $out, $d ) ) {
		foreach ( array_unique( $d[0] ) as $line ) {
			echo '      ! ' . $line . "\n";
		}
		$failures += count( $d[0] );
	}

	if ( 0 !== (int) ( isset( $m[2] ) ? $m[2] : 1 ) ) {
		echo $out;
	}
}

echo str_repeat( '-', 52 ) . "\n";
printf( "  %d assertions, %d failures\n", $total, $failures );

exit( ( $failures > 0 || $broken ) ? 1 : 0 );
