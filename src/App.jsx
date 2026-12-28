import React from 'react';
import { StoreProvider } from './context/StoreContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HeroBanner from './components/Home/HeroBanner';
import CustomerReviews from './components/Home/CustomerReviews';
import WholesaleSection from './components/Sections/WholesaleSection';
import InHandSection from './components/Sections/InHandSection';
import PoliciesSection from './components/Sections/PoliciesSection';
import WholesaleAccessSection from './components/Sections/WholesaleAccessSection';
import TeamSection from './components/Sections/TeamSection';
import ContactSection from './components/Sections/ContactSection';
import OrderModal from './components/OrderModal';

function MainApp() {
  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-sakura-100 font-sans selection:bg-sakura-500 selection:text-white">
      <Header />
      <main className="flex-1">
        <HeroBanner />
        <WholesaleSection />
        <WholesaleAccessSection />
        <InHandSection />
        <PoliciesSection />
        <CustomerReviews />
        <TeamSection />
        <ContactSection />
      </main>
      <OrderModal />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MainApp />
    </StoreProvider>
  );
}
