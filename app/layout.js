import "./globals.css";

export const metadata = {
  title: "Grace Before Hustle",
  description: "A faith-first life operating system for Christian women.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
