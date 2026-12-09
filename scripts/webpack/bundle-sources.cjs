/**
 * Webpack plugin: writes languages/<domain>-js-bundles.json, which lists for
 * every built script the source files compiled into it, with paths relative to
 * the plugin ("src/…", "../bpl-tools/…") as babel-plugin-makepot writes them in
 * the references of languages/<domain>-js.pot.
 *
 * scripts/i18n.mjs uses the two together to file each JavaScript string under
 * the built scripts that really contain it. That covers the scripts WP-CLI
 * cannot parse, and it keeps the strings of scripts a tree does not ship -
 * Pro's, in the WordPress.org tree - out of that tree's POT.
 *
 * Neither file ships: scripts/bundle.mjs leaves both out of the zips.
 *
 * The same file is in every bPlugins block with a Pro version.
 */
const { mkdirSync, writeFileSync } = require("fs");
const path = require("path");

module.exports = class BundleSourcesPlugin {
  /**
   * @param {{ root: string, file: string }} options The plugin folder, and the JSON file to write.
   */
  constructor({ root, file }) {
    this.root = root;
    this.file = file;
  }

  apply(compiler) {
    compiler.hooks.done.tap("BundleSourcesPlugin", ({ compilation }) => {
      if (compilation.errors.length) return;

      const rel = (abs) => path.relative(this.root, abs).split(path.sep).join("/");
      const outDir = rel(compilation.outputOptions.path);

      // A concatenated module holds the modules webpack merged into it.
      const collect = (module, into) => {
        if (module.modules) {
          module.modules.forEach((inner) => collect(inner, into));
          return;
        }

        if (!module.resource) return;

        const file = rel(module.resource.split("?")[0]);
        if (!file.includes("node_modules/")) into.add(file);
      };

      const map = {};

      for (const chunk of compilation.chunks) {
        const sources = new Set();

        for (const module of compilation.chunkGraph.getChunkModulesIterable(chunk)) {
          collect(module, sources);
        }

        for (const file of chunk.files) {
          if (file.endsWith(".js")) map[`${outDir}/${file}`] = [...sources].sort();
        }
      }

      mkdirSync(path.dirname(this.file), { recursive: true });
      writeFileSync(this.file, JSON.stringify(map, null, 1) + "\n");
    });
  }
};
