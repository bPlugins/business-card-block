<?php

if ( ! defined( 'ABSPATH' ) ) { exit; }

if ( ! function_exists( 'bcb_pro_active' ) ) {
	/**
	 * Whether Business Card Block Pro is installed and running.
	 *
	 * This plugin checks no licence and locks nothing. Pro, a separate
	 * download, answers true through the `bcb_pro_active` filter, and the
	 * answer is only used to hide upgrade links from people who already have
	 * Pro. Every feature in this plugin works the same either way.
	 *
	 * @return bool
	 */
	function bcb_pro_active() {
		return (bool) apply_filters( 'bcb_pro_active', false );
	}
}
