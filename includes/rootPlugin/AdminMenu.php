<?php

namespace BusinessCardBlock;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class AdminMenu {
	function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ] );
		add_action( 'wp_ajax_business_card_block_disabled_blocks', [ $this, 'handleDisabledBlocks' ] );
		// WordPress 7.2 and later answer a page that no longer exists with
		// wp_admin_page_not_found; earlier versions with admin_page_access_denied.
		add_action( 'wp_admin_page_not_found', [ $this, 'redirectOldDashboardSlug' ] );
		add_action( 'admin_page_access_denied', [ $this, 'redirectOldDashboardSlug' ] );
	}

	/**
	 * Help & Demos was at page=bcb-dashboard in earlier versions. WordPress
	 * would say the page does not exist (or is not allowed); a bookmark to the
	 * old address is sent to the screen instead.
	 */
	public function redirectOldDashboardSlug() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a redirect only; nothing is changed.
		$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';

		if ( 'bcb-dashboard' === $page && current_user_can( 'manage_options' ) ) {
			wp_safe_redirect( admin_url( 'edit.php?post_type=bcb&page=business-card-block-dashboard' ) );
			exit;
		}
	}

	/**
	 * Persist the set of blocks the user has turned off from the dashboard
	 * Blocks page. Stores an array of block names in the `bcbDisabledBlocks`
	 * option, which Init.php reads to skip registering those blocks.
	 */
	public function handleDisabledBlocks() {
		$nonce = isset( $_POST['_wpnonce'] ) ? sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ) ) : null;
		if ( ! wp_verify_nonce( $nonce, 'business_card_block_disabled_blocks' ) || ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Invalid request.', 'business-card-block' ) );
		}

		$data = isset( $_POST['data'] ) ? json_decode( sanitize_text_field( wp_unslash( $_POST['data'] ) ), true ) : null;

		if ( is_array( $data ) ) {
			// Only names of blocks this plugin ships are kept.
			$data = array_values( array_intersect( array_map( 'sanitize_text_field', array_filter( $data, 'is_string' ) ), $this->shippedBlocks() ) );
			// Saved by earlier versions under this name, so it is kept.
			update_option( 'bcbDisabledBlocks', $data );
			wp_send_json_success( $data );
		}

		wp_send_json_success( get_option( 'bcbDisabledBlocks', [] ) );
	}

	/**
	 * Names of the blocks this plugin ships, read from their block.json files.
	 *
	 * Not from the block registry: a block switched off on the Blocks screen is
	 * not registered, and has to stay in the saved list.
	 *
	 * @return string[]
	 */
	private function shippedBlocks() {
		$names = [];

		foreach ( (array) glob( BUSINESS_CARD_BLOCK_DIR_PATH . 'build/blocks/*/block.json' ) as $file ) {
			$meta = wp_json_file_decode( $file, [ 'associative' => true ] );

			if ( is_array( $meta ) && ! empty( $meta['name'] ) && is_string( $meta['name'] ) ) {
				$names[] = $meta['name'];
			}
		}

		return $names;
	}

	public function adminMenu() {
		add_submenu_page(
			'edit.php?post_type=bcb',
			__( 'Help & Demos - Business Card', 'business-card-block' ),
			__( 'Help & Demos', 'business-card-block' ),
			'manage_options',
			'business-card-block-dashboard',
			[ $this, 'renderHelpAndDemoPage' ]
		);
	}

	public function renderHelpAndDemoPage() {
		/**
		 * Data for the Help & Demos screen. Business Card Block Pro adds what
		 * its own screens need through this filter.
		 *
		 * @param array $info Screen data.
		 */
		$info = apply_filters(
			'business_card_block_dashboard_info',
			[
				'version'             => BUSINESS_CARD_BLOCK_VERSION,
				'proActive'           => business_card_block_pro_active(),
				'adminUrl'            => admin_url(),
				'imagesUrl'           => BUSINESS_CARD_BLOCK_DIR_URL . 'public/images/',
				'disabledBlocksNonce' => wp_create_nonce( 'business_card_block_disabled_blocks' ),
				'bcbDisabledBlocks'   => get_option( 'bcbDisabledBlocks', [] ),
			]
		);
		?>
<div id='bcbHelpAndDemos' data-info='<?php echo esc_attr( wp_json_encode( $info ) ); ?>'></div>
		<?php
	}
}
