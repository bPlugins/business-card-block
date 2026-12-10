<?php

namespace BusinessCardBlock;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Enqueue {
    function __construct() {
        add_action( 'enqueue_block_assets', [$this, 'enqueueBlockAssets'] );
        add_action('enqueue_block_editor_assets', [$this, 'enqueueBlockEditorAssets']);
        add_action( 'admin_enqueue_scripts', [$this, 'adminEnqueueScripts']);
        add_filter( 'block_editor_settings_all', [$this, 'injectEditorIframeStyles'], 10, 2 );
        add_action( 'admin_notices', [$this, 'missingBuildNotice'] );
    }

    /**
     * The dependencies and version webpack recorded for a built script, or
     * null when build/ is missing: a copy of the source that was never built,
     * such as GitHub's "Source code" download. The script is then skipped and
     * missingBuildNotice() says what to do, instead of a fatal error.
     *
     * @param string $name Script name under build/, without .js.
     * @return array|null
     */
    public static function asset( $name ) {
        $file = BUSINESS_CARD_BLOCK_DIR_PATH . 'build/' . $name . '.asset.php';

        return file_exists( $file ) ? include $file : null;
    }

    /**
     * Says so when the compiled files are missing, on the Plugins screen and
     * the plugin's own screens, to people who can install plugins.
     */
    function missingBuildNotice() {
        if ( file_exists( BUSINESS_CARD_BLOCK_DIR_PATH . 'build/blocks/card/block.json' ) || ! current_user_can( 'install_plugins' ) ) {
            return;
        }

        $screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

        if ( ! $screen || ( 'plugins' !== $screen->base && 'bcb' !== $screen->post_type && false === strpos( (string) $screen->id, 'business-card-block-dashboard' ) ) ) {
            return;
        }

        printf(
            '<div class="notice notice-error"><p>%s</p></div>',
            esc_html__( 'Business Card Block is missing its compiled files (the build folder), so the block and its screens cannot load. Install the plugin from its release zip, or run npm install and npm run build in its folder.', 'business-card-block' )
        );
    }

    /**
     * The shortcode clip + chooser render inside the block-editor canvas, which
     * is an <iframe>. Styles enqueued on the outer document don't reach it, so
     * push the chooser stylesheet into the iframe via the editor "styles"
     * setting — scoped to the Business Card CPT only.
     */
    function injectEditorIframeStyles( $settings, $context ) {
        if ( empty( $context->post ) || 'bcb' !== $context->post->post_type ) {
            return $settings;
        }

        $css_path = BUSINESS_CARD_BLOCK_DIR_PATH . 'build/admin-block-chooser.css';
        if ( file_exists( $css_path ) ) {
            $css = file_get_contents( $css_path );
            if ( $css ) {
                $settings['styles'][] = [ 'css' => $css ];
            }
        }

        return $settings;
    }

    
	function enqueueBlockAssets(){
		wp_register_style( 'business-card-block-font-awesome', BUSINESS_CARD_BLOCK_DIR_URL . 'public/css/font-awesome.min.css', [], '6.7.2' );
	}
	
	
    function enqueueBlockEditorAssets(){
	    // Contact-type table (labels, link templates, default glyphs). PHP owns
	    // the link formats; the editor only reads them, so a URL scheme is
	    // never written down in two places.
	    $business_card_block_contact_types = 'window.businessCardBlockContactTypes = ' . wp_json_encode( \BusinessCardBlock\Card\Contacts::js_table() ) . ';';
	    wp_add_inline_script('business-card-editor-script', $business_card_block_contact_types, 'before');

	    // Where the "available in the Premium version" notes in the block
	    // settings link to. Whether Business Card Block Pro is here the editor
	    // learns from Pro's own scripts (the bcb.pro.active filter), which load
	    // only while it is licensed; nothing in this plugin is switched off.
	    wp_add_inline_script(
	        'business-card-editor-script',
	        sprintf( 'var businessCardBlockPricingUrl = %s;', wp_json_encode( admin_url( 'edit.php?post_type=bcb&page=business-card-block-dashboard#/pricing' ) ) ),
	        'before'
	    );

	    // Template chooser: only on the Business Card CPT editor (post-new.php / post.php).
	    $screen = function_exists('get_current_screen') ? get_current_screen() : null;
	    $asset = ( $screen && 'bcb' === $screen->post_type ) ? self::asset( 'admin-block-chooser' ) : null;
	    if ($asset) {
	        wp_enqueue_script(
	            'business-card-block-chooser',
	            BUSINESS_CARD_BLOCK_DIR_URL . 'build/admin-block-chooser.js',
	            $asset['dependencies'],
	            $asset['version'],
	            true
	        );
	        wp_set_script_translations( 'business-card-block-chooser', 'business-card-block', BUSINESS_CARD_BLOCK_DIR_PATH . 'languages' );
	        wp_enqueue_style(
	            'business-card-block-chooser',
	            BUSINESS_CARD_BLOCK_DIR_URL . 'build/admin-block-chooser.css',
	            [],
	            $asset['version']
	        );
	    }
    }
	
   

    function adminEnqueueScripts($screen){
        global $typenow;

        // Assets for the Business Card CPT screens (post list/edit): shortcode-copy helper, etc.
        if ('bcb' === $typenow) {
            wp_enqueue_style('business-card-block-admin-post', BUSINESS_CARD_BLOCK_DIR_URL . 'build/admin-post.css', [], BUSINESS_CARD_BLOCK_VERSION);
			wp_enqueue_script('business-card-block-admin-post', BUSINESS_CARD_BLOCK_DIR_URL . 'build/admin-post.js', [], BUSINESS_CARD_BLOCK_VERSION, true);
			wp_set_script_translations( 'business-card-block-admin-post', 'business-card-block', BUSINESS_CARD_BLOCK_DIR_PATH . 'languages' );
        }

        // Help & Demos dashboard React app. The submenu lives under the `bcb` CPT, so it can be
        // reached as either edit.php?post_type=bcb&page=business-card-block-dashboard or admin.php?page=business-card-block-dashboard.
        // Gate on the unique page slug so the assets load regardless of the entry URL (the previous
        // `$typenow === 'bcb'` check failed for the admin.php form, leaving the page blank).
        // Use sanitize_text_field (not sanitize_key) to preserve the slug's uppercase `D`.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only screen check, no state change.
        $page = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';

        // Read dependencies/version from the build manifest so externals like wp-api-fetch are
        // always loaded (the old hardcoded list omitted it, which could break the bundle at runtime).
        $asset = 'business-card-block-dashboard' === $page ? self::asset( 'admin-dashboard' ) : null;

        if ($asset) {
            wp_enqueue_style('business-card-block-admin-style', BUSINESS_CARD_BLOCK_DIR_URL . 'build/admin-dashboard.css', false, BUSINESS_CARD_BLOCK_VERSION);

            wp_enqueue_script(
                'business-card-block-admin-script',
                BUSINESS_CARD_BLOCK_DIR_URL . 'build/admin-dashboard.js',
                array_merge($asset['dependencies'], ["wp-util"]),
                $asset['version'],
                true
            );
            wp_set_script_translations( 'business-card-block-admin-script', 'business-card-block', BUSINESS_CARD_BLOCK_DIR_PATH . 'languages' );
        }
    }
  
}
