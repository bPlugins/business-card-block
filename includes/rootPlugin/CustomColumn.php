<?php

namespace BCB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CustomColumn {
    function __construct() {
        add_filter('manage_bcb_posts_columns', [$this, 'manageBCBPostsColumns'], 10);
		add_action('manage_bcb_posts_custom_column', [$this, 'manageBCBPostsCustomColumns'], 10, 2);
	}

	function manageBCBPostsColumns($defaults){
		unset($defaults['date']);
		$defaults['shortcode'] = __( 'Shortcode', 'business-card-block' );
		$defaults['date'] = __( 'Date', 'business-card-block' );
		return $defaults;
	}

	function manageBCBPostsCustomColumns($column_name, $post_ID){
		if ($column_name == 'shortcode') {
			echo '<div class="bPlAdminShortcode" id="bPlAdminShortcode-' . esc_attr($post_ID) . '">
				<input value="[bcb id=\"' . esc_attr($post_ID) . '\"]" onclick="copyBPlAdminShortcode(\'' . esc_attr($post_ID) . '\')">
				<span class="tooltip" data-copied="' . esc_attr__('Copied!', 'business-card-block') . '">' . esc_html__('Copy To Clipboard', 'business-card-block') . '</span>
			</div>';
		}
	}


}