/**
 * Keeps JavaScript hooks added under a plugin's old hook names working after a
 * rename, the way do_action_deprecated() does for PHP hooks.
 *
 * Every callback added to a hook whose name starts with `from` is also added
 * to the same hook under `to`, which is the name the plugin now runs: hooks
 * that were already added when this runs, and every one added later (through
 * @wordpress/hooks' own "hookAdded" action). The old names themselves are never
 * run by the plugin any more.
 *
 * Several of a plugin's scripts can load on one page and share the same hooks,
 * so it installs once per page; a callback is never copied twice.
 *
 * The same file is in every bPlugins block that renamed its hooks.
 */

import { addAction, addFilter, filters, hasAction } from "@wordpress/hooks";

/**
 * @param {string} from Old hook-name prefix, e.g. "svb.".
 * @param {string} to   New hook-name prefix, e.g. "bpsvb.".
 */
export const aliasHooks = (from, to) => {
  const namespace = `${to}legacy-hook-names`;

  if (hasAction("hookAdded", namespace)) {
    return;
  }

  const copy = (hookName, callbackNamespace, callback, priority) => {
    if ("string" === typeof hookName && hookName.startsWith(from) && "function" === typeof callback) {
      addFilter(to + hookName.slice(from.length), callbackNamespace, callback, priority);
    }
  };

  // Callbacks added before this ran.
  Object.keys(filters || {}).forEach((hookName) => {
    const handlers = filters[hookName]?.handlers;

    if (Array.isArray(handlers)) {
      handlers.forEach((handler) => copy(hookName, handler.namespace, handler.callback, handler.priority));
    }
  });

  // And every one added from now on.
  addAction("hookAdded", namespace, copy);
};
