/**
 * Resolve hook: lets the test suite import the site's own data modules.
 *
 * src/ is written for Vite, which resolves `./site` to `./site.ts`. Node's ESM
 * resolver requires the extension. Rather than rewrite the imports in src/ to
 * suit the tests - the templates are the product, the tests are not - this hook
 * retries a failed relative resolution with `.ts` appended.
 *
 * Node's built-in type stripping handles the file itself once it is found.
 */
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (err) {
    if (specifier.startsWith('.') && !/\.[cm]?[jt]sx?$/i.test(specifier)) {
      return next(`${specifier}.ts`, context);
    }
    throw err;
  }
}
