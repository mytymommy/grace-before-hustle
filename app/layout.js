import "./globals.css";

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
  themeColor: "#fbfaf7",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
