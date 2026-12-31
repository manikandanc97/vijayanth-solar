import fs from "node:fs";
import module from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

/**
 * Registers a minimal Node.js module resolve hook so migration scripts can
 * directly import repository TypeScript modules using the `@/*` path alias.
 */
export function registerAliasLoader() {
  module.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier.startsWith("@/")) {
        const basePath = path.join(REPO_ROOT, specifier.slice(2));
        const candidates = [
          basePath,
          `${basePath}.ts`,
          `${basePath}.tsx`,
          path.join(basePath, "index.ts"),
          path.join(basePath, "index.tsx"),
        ];

        for (const candidate of candidates) {
          if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
            return {
              url: pathToFileURL(candidate).href,
              shortCircuit: true,
            };
          }
        }
      }

      if (
        (specifier.startsWith("./") || specifier.startsWith("../")) &&
        context.parentURL?.startsWith("file://")
      ) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const basePath = path.resolve(parentDir, specifier);
        if (!path.extname(basePath)) {
          for (const candidate of [`${basePath}.ts`, `${basePath}.tsx`]) {
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              return {
                url: pathToFileURL(candidate).href,
                shortCircuit: true,
              };
            }
          }
        }
      }

      return nextResolve(specifier, context);
    },
  });
}
