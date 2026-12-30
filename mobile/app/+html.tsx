import { ScrollViewStyleReset } from 'expo-router/html';
import { palette } from '@/constants/palette';

// This file is web-only and used to configure the root HTML for every
// web page during static rendering.
// The contents of this function only run in Node.js environments and
// do not have access to the DOM or browser APIs.
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />

        {/* 
          Disable body scrolling on web. This makes ScrollView components work closer to how they do on native. 
          However, body scrolling is often nice to have for mobile web. If you want to enable it, remove this line.
        */}
        <ScrollViewStyleReset />

        {/* Using raw CSS styles as an escape-hatch to ensure the background color never flickers in dark-mode. */}
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
        {/* Add any additional <head> elements that you want globally available on web... */}
      </head>
      <body>{children}</body>
    </html>
  );
}

const responsiveBackground = `
@font-face {
  font-family: Montserrat;
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url('/fonts/montserrat-latin-wght-normal.woff2') format('woff2');
}
html, body, #root { height: 100%; height: 100dvh; }
#root { max-width: 1000px; margin: 0 auto; }
.report-date { flex: 1 1 155px; min-width: 0; }
.report-date input {
  display: block; box-sizing: border-box; width: 100%; min-width: 0;
  min-height: 44px; margin-top: 4px; padding: 8px; border: 1px solid;
  border-radius: 6px; font-size: 16px;
}
body, #root [dir="auto"], #root input, #root textarea, #root button {
  font-family: Arial, sans-serif;
}
#root [role="heading"], #root :is(h1,h2,h3,h4,h5,h6) {
  font-family: Montserrat, Arial, sans-serif;
}
body {
  background-color: ${palette.light.canvas};
  font-variant-numeric: tabular-nums;
}
::selection {
  background-color: ${palette.light.accentWeak};
  color: ${palette.light.ink};
}
@media (prefers-color-scheme: dark) {
  body {
    background-color: ${palette.dark.canvas};
  }
}`;
