<?php
/**
 * Plugin Name: Business Card Block
 * Description: Build a digital business card with a scannable QR code, a downloadable vCard and tap-to-call contact links. No CSS needed.
 * Version: 2.2.1
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.txt
 * Text Domain: business-card-block
 */

// ABS PATH
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Business Card Block Pro includes everything this plugin does. When both are
// active, whichever one WordPress loads second leaves the work to the first.
// Versions before 2.2.0 named their constant BCB_PLUGIN_VERSION, so an older
// copy is recognised too.
if ( ! defined( 'BUSINESS_CARD_BLOCK_VERSION' ) && ! defined( 'BCB_PLUGIN_VERSION' ) ) {
	// Constant
	define( 'BUSINESS_CARD_BLOCK_VERSION', '2.2.1' );
	define( 'BUSINESS_CARD_BLOCK_DIR_URL', plugin_dir_url( __FILE__ ) );
	define( 'BUSINESS_CARD_BLOCK_DIR_PATH', plugin_dir_path( __FILE__ ) );


	require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/utils/functions.php';
	require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/plugin.php';

}
