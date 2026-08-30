import React from 'react';
import { render } from 'ink';
import { App } from './app.js';

export function startAtlas(_config?: any) {
  const { waitUntilExit } = render(React.createElement(App));
  return waitUntilExit();
}

export { renderBanner } from './banner.js';
export { theme } from './theme.js';
export { App } from './app.js';
