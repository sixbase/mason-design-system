import '@ds/tokens/fonts.css';
import '@ds/tokens/css';
import '@ds/motion/css';
import * as library from '@ds/components';
import './frame.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FrameApp } from './FrameApp';
import {
  installErrorReporting,
  installKeyForwarding,
  installLinkRouting,
  installScrollLink,
  installShellListener,
  scrollToStory,
} from './environment';

// The whole library, up front, so its CSS loads completely and in the
// library's own order. Left to code splitting, the production build put
// Container, Icon and LayoutGrid in a chunk whose CSS was never linked: the
// published store pages had no side margins and 34px icons, while the dev
// server looked right. (Read below so the bundler can't drop the import.)
if (Object.keys(library).length === 0) throw new Error('@ds/components is empty');

// Document-level wiring, once per frame — outside React so StrictMode's
// double-mount can't register every listener twice.
installErrorReporting();
installScrollLink();
installKeyForwarding();
installLinkRouting();
installShellListener((story, offset) => scrollToStory(story, offset));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FrameApp />
  </StrictMode>,
);
