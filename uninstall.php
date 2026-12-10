<?php
/**
 * Runs when Business Card Block is deleted from the Plugins screen.
 *
 * Removes the plugin's cached QR codes, the data that earlier versions'
 * opt-in screen (Freemius Lite) stored, and - unless Business Card Block Pro
 * is still installed, which uses it too - the Blocks screen setting. Business
 * cards are posts you made, so they are kept.
 *
 * @package Business_Card_Block
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

global $wpdb;

// Cached QR codes (transients). business_card_block_qr_ is the current name,
// bcb_qr_ the one earlier versions used.
foreach ( array( 'business_card_block_qr_', 'bcb_qr_' ) as $business_card_block_uninstall_prefix ) {
	foreach ( array( '_transient_', '_transient_timeout_' ) as $business_card_block_uninstall_kind ) {
		$wpdb->query( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a one-off bulk delete; there is no API for deleting transients by prefix.
			$wpdb->prepare(
				"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s",
				$wpdb->esc_like( $business_card_block_uninstall_kind . $business_card_block_uninstall_prefix ) . '%'
			)
		);
	}
}

// Left by the opt-in screen of earlier versions. fs_lite_accounts is shared by
// every bPlugins plugin that used it, so only this plugin's entries go.
delete_option( 'business-card-block-redirect' );

$business_card_block_uninstall_accounts = get_option( 'fs_lite_accounts' );

if ( is_array( $business_card_block_uninstall_accounts ) ) {
	foreach ( $business_card_block_uninstall_accounts as $business_card_block_uninstall_type => $business_card_block_uninstall_entries ) {
		if ( is_array( $business_card_block_uninstall_entries ) ) {
			unset( $business_card_block_uninstall_entries['business-card-block'] );
		}

		if ( empty( $business_card_block_uninstall_entries ) ) {
			unset( $business_card_block_uninstall_accounts[ $business_card_block_uninstall_type ] );
		} else {
			$business_card_block_uninstall_accounts[ $business_card_block_uninstall_type ] = $business_card_block_uninstall_entries;
		}
	}

	if ( empty( $business_card_block_uninstall_accounts ) ) {
		delete_option( 'fs_lite_accounts' );
	} else {
		update_option( 'fs_lite_accounts', $business_card_block_uninstall_accounts );
	}
}

/**
 * Whether another copy of this plugin - the Pro edition, in whatever folder - is
 * installed. It uses the same Blocks screen setting, so while it is there, deleting this copy
 * must not take them.
 *
 * @return bool
 */
function business_card_block_uninstall_other_copy() {
	if ( ! function_exists( 'get_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}

	$business_card_block_uninstall_self = dirname( plugin_basename( __FILE__ ) );

	foreach ( get_plugins() as $business_card_block_uninstall_file => $business_card_block_uninstall_data ) {
		if ( 'business-card-block' === ( $business_card_block_uninstall_data['TextDomain'] ?? '' ) && dirname( $business_card_block_uninstall_file ) !== $business_card_block_uninstall_self ) {
			return true;
		}
	}

	return false;
}

// The blocks turned off on the Blocks screen. Business Card Block Pro reads
// the same setting, so it stays while Pro is installed.
if ( ! business_card_block_uninstall_other_copy() ) {
	delete_option( 'bcbDisabledBlocks' );
}
