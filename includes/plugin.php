<?php

namespace BusinessCardBlock;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Loads the plugin's classes and starts them.
 */
class Plugin {
	function __construct() {
		$this->loaded_classes();
	}

	function loaded_classes() {
		// Shared card model. Loaded first: every block's render.php and the
		// shortcode, REST and Elementor layers all resolve through these.
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/Card/Contacts.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/Card/Model.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/Card/VCard.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/Card/QR.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/Card/Schema.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/Card/Render.php';

		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/Init.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/Enqueue.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/AdminMenu.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/ShortCode.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/CustomColumn.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/Rest.php';
		require_once BUSINESS_CARD_BLOCK_DIR_PATH . 'includes/rootPlugin/Elementor.php';

		new Init();
		new Enqueue();
		new AdminMenu();
		new ShortCode();
		new CustomColumn();
		new Rest();
		new Elementor();
	}
}

new Plugin();
