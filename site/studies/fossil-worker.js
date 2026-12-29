import { survival, visits } from './fossil.js';

postMessage({ visits: ['free', 'select', 'clamp'].map((mode) => visits(mode, 64)) });
postMessage({ survival: [2139, 2395].map((s) => survival(s, 68)) });
close();
