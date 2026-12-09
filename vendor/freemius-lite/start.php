<?php
if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('BPluginsFSLite')) {
    require_once(dirname(__FILE__) . '/require.php');

    class BPluginsFSLite
    {

        protected $file = null;
        public $prefix = '';
        protected $config =  null;
        protected $__FILE__ = __FILE__;
        private $lc = null;

        function __construct($config = [])
        {
            $this->__FILE__ = $config['__FILE__'];
            $this->config = (object) $config;
            $this->prefix = $this->config->prefix ?? $this->config->slug;

            if (\is_admin()) {
                new FSActivate($this->config, $this->__FILE__);
            }
        }

        public function can_use_premium_feature()
        {
            return $this->is_premium();
        }

        /**
         * The Lite SDK has no licensing: it is the opt-in screen only. These
         * methods exist so code written for the full Freemius SDK can call
         * them, and they always answer false.
         */
        public function is_premium()
        {
            return false;
        }

        public function uninstall_plugin()
        {
            deactivate_plugins(plugin_basename($this->__FILE__));
        }

        function can_use_premium_code()
        {
            return $this->is_premium();
        }

        function can_use_premium_code__premium_only()
        {
            return $this->is_premium();
        }

        function is__premium_only()
        {
            return $this->is_premium();
        }

        /**
         * Called by another copy of this plugin (its Pro version) while it
         * loads. Only this copy switches itself off, so the two never run at
         * once. No other plugin's activation is ever changed.
         */
        function set_basename($is_premium, $__FILE__)
        {
            if (!function_exists('is_plugin_active')) {
                require_once ABSPATH . 'wp-admin/includes/plugin.php';
            }

            $own = plugin_basename($this->__FILE__);

            if (is_plugin_active($own)) {
                deactivate_plugins($own);
            }
        }
    }
}


if (!function_exists('fs_lite_dynamic_init')) {
    function fs_lite_dynamic_init($module)
    {
        try {
            if (function_exists('fs_dynamic_init')) {
                return fs_dynamic_init($module);
            }

            $caller = debug_backtrace();

            if (isset($caller[0]['file'])) {
                $module['__FILE__'] = $caller[0]['file'];
            }

            if (!isset($module['__FILE__'])) {
                throw new Error("No __FILE__");
            }



            $fs = new BPluginsFSLite($module);
            return $fs;
        } catch (\Throwable $th) {
            throw $th;
        }
    }
}
