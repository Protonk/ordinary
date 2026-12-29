import { bridge } from './lamps.js';

self.onmessage = ({ data: [radius, spacing] }) => self.postMessage(bridge(radius, spacing));
