import { handbookStories } from '../handbook-labs.mjs';
import core from './core.mjs';
import language from './language.mjs';
import library from './library.mjs';
import systems from './systems.mjs';

import { osStories } from '../os-curriculum.mjs';

export const stories = { ...core, ...language, ...library, ...systems, ...handbookStories, ...osStories };
