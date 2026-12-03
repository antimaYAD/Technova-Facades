import { Toaster } from "sonner";
import Navbar from "./components/Navbar";
import WhatsAppFab from "./components/WhatsAppFab";
import Hero from "./sections/Hero";
import TrustStrip from "./sections/TrustStrip";
import Products from "./sections/Products";
import Specifier from "./sections/Specifier";
import Ecosystem from "./sections/Ecosystem";
import Rfq from "./sections/Rfq";
import Footer from "./sections/Footer";
import { RfqProvider } from "./state/rfq";

export default function App() {
  return (
    <RfqProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <TrustStrip />
        <Products />
        <Specifier />
        <Ecosystem />
        <Rfq />
      </main>
      <Footer />
      <WhatsAppFab />
      <Toaster position="top-center" offset={76} closeButton toastOptions={{ style: { borderRadius: 8, border: "1px solid #E2E8F0" } }} />
    </RfqProvider>
  );
}
