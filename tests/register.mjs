/** Registers the .ts resolve hook before the suite loads. See ts-resolve.mjs. */
import { register } from 'node:module';
register('./ts-resolve.mjs', import.meta.url);
