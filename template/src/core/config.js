// Only the Papertrails settings used by the authored journey enter the app bundle.
import * as shared from './config/shared.js';
import { spring } from './config/fold.js';
import { palette, lights, dof, post, QUALITY } from './config/render.js';
import { assets } from './config/assets.js';
export const TILE_SIZE = shared.TILE_SIZE;
export { QUALITY };
export const CONFIG = { ...shared, spring, palette, lights, dof, post, assets, QUALITY };
export function qualitySettings(level) { return QUALITY[level] || QUALITY.med; }
