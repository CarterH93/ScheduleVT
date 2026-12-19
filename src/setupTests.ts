import { TextEncoder } from "util";

// The jsdom version bundled with react-scripts predates this browser API.
Object.assign(globalThis, { TextEncoder });
