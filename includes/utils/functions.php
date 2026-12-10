<?php

if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Whether Business Card Block Pro is installed and running.
 *
 * This plugin checks no licence and locks nothing. Pro, a separate download,
 * answers true through the `business_card_block_pro_active` filter, and the
 * answer is only used to hide upgrade links from people who already have Pro.
 * Every feature in this plugin works the same either way.
 *
 * @return bool
 */
function business_card_block_pro_active() {
	return (bool) apply_filters( 'business_card_block_pro_active', false );
}
