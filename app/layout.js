import "./globals.css";
import BrandHeader from "./components/BrandHeader";
import MobileNav from "./components/MobileNav";

export const metadata = {
  title: "Grace Before Hustle",
  description: "Faith-led life management with peace, purpose, and grace."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <BrandHeader />
        <main className="site-main">{children}</main>
        <MobileNav />
      </body>
    </html>
  );
}
