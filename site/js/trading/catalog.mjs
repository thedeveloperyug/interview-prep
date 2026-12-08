import { applications } from './applications.mjs';
import { coreAreas } from './core.mjs';

export { applications, coreAreas };
export const tradingLabs = [...applications, ...coreAreas];
export const labHref = (lab) => '#/cpp/applications/' + lab.id;
export const sourceFile = (lab) => 'applications/' + lab.id + '.cpp';
