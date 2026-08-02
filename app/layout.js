import "./globals.css";
import ThemeProvider from "./components/ThemeProvider";

export const metadata = {
  title: {
    default: "Grace Before Hustle",
    template: "%s | Grace Before Hustle",
  },
  description: "A peaceful, editable AI life operating system for faith, family, wellness, work, and purpose.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fffdf9",
};

const themeBootScript = `
(function () {
  try {
    var raw = localStorage.getItem('gbh-theme-v1');
    if (!raw) return;
    var t = JSON.parse(raw);
    var map = {
      background: '--theme-background', backgroundSoft: '--theme-background-soft',
      card: '--theme-card', text: '--theme-text', heading: '--theme-heading',
      muted: '--theme-muted', accent: '--theme-accent', accentDeep: '--theme-accent-deep',
      olive: '--theme-olive', sidebar: '--theme-sidebar', sidebarText: '--theme-sidebar-text',
      headingFont: '--theme-heading-font', bodyFont: '--theme-body-font', scriptFont: '--theme-script-font'
    };
    Object.keys(map).forEach(function (key) {
      if (t[key]) document.documentElement.style.setProperty(map[key], t[key]);
    });
    document.documentElement.dataset.gbhTheme = t.id || 'custom';
    document.documentElement.dataset.gbhMode = t.mode || 'light';
    document.documentElement.style.colorScheme = t.mode === 'dark' ? 'dark' : 'light';
  } catch (error) {}
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Allura&family=Great+Vibes&family=Parisienne&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
