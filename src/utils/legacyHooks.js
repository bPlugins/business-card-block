/**
 * Hooks added under the names used before 2.2.1 (bcb.*) keep working: they are
 * also added under the businessCardBlock.* names the plugin now runs. Imported
 * first by every script entry, so it is in place before any other module runs.
 */
import { aliasHooks } from "./hookAliases";

aliasHooks("bcb.", "businessCardBlock.");
