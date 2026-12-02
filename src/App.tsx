import { useState, useEffect } from 'react';
import { Navbar, NavPage } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { BookingBar } from './components/BookingBar';
import { TrustBadges } from './components/TrustBadges';
import { Fleet3DShowroom } from './components/Fleet3DShowroom';
import { GrandCabinHighlight } from './components/GrandCabinHighlight';
import { FleetGrid } from './components/FleetGrid';
import { ServicesSection } from './components/ServicesSection';
import { RoutesSection } from './components/RoutesSection';
import { BulletproofSection } from './components/BulletproofSection';
import { ChanganOshanShowcase } from './components/ChanganOshanShowcase';
import { RawalpindiRoutesSection } from './components/RawalpindiRoutesSection';
import { HowToBook } from './components/HowToBook';
import { Testimonials } from './components/Testimonials';
import { CallToAction } from './components/CallToAction';
import { Footer } from './components/Footer';
import { AboutUsPage } from './pages/AboutUsPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { SpecsModal } from './components/SpecsModal';
import { BookingModal } from './components/BookingModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { SectionHeader } from './components/SectionHeader';
import { Vehicle } from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<NavPage>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      if (path === '/privacy-policy' || path === '/privacy' || hash === '#privacy-policy' || hash === '#privacy') {
        return 'privacy';
      }
      if (path === '/about') return 'about';
      if (path === '/services') return 'services';
      if (path === '/fleet') return 'fleet';
      if (path === '/routes') return 'routes';
      if (path === '/contact') return 'contact';
    }
    return 'home';
  });
  const [specsVehicle, setSpecsVehicle] = useState<Vehicle | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [preselectedVehicle, setPreselectedVehicle] = useState<string | undefined>(undefined);

  useEffect(() => {
    const handleLocation = () => {
      const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      const hash = window.location.hash.toLowerCase();
      if (path === '/privacy-policy' || path === '/privacy' || hash === '#privacy-policy' || hash === '#privacy') {
        setCurrentPage('privacy');
      } else if (path === '/about' || hash === '#about') {
        setCurrentPage('about');
      } else if (path === '/services' || hash === '#services') {
        setCurrentPage('services');
      } else if (path === '/fleet' || hash === '#fleet') {
        setCurrentPage('fleet');
      } else if (path === '/routes' || hash === '#routes') {
        setCurrentPage('routes');
      } else if (path === '/contact' || hash === '#contact') {
        setCurrentPage('contact');
      } else if (path === '' || path === '/' || hash === '#home') {
        setCurrentPage('home');
      }
    };

    window.addEventListener('popstate', handleLocation);
    window.addEventListener('hashchange', handleLocation);
    return () => {
      window.removeEventListener('popstate', handleLocation);
      window.removeEventListener('hashchange', handleLocation);
    };
  }, []);

  const PAGE_SEO: Record<NavPage, { title: string; description: string; path: string }> = {
    home: {
      title: 'PAK E DRIVE - Parkedrive | Rent A Car Karachi & Pakistan',
      description:
        'Official Chauffeur & Executive Fleet on parkedrive.com in Karachi, Rawalpindi, Islamabad & All Pakistan. Luxury SUVs, sedans, bulletproof B6+ & wedding cars.',
      path: '/',
    },
    fleet: {
      title: 'Our Fleet & Rates | PAK E DRIVE - Corolla, Prado, Fortuner & B6+',
      description:
        'Browse PAK E DRIVE verified fleet and transparent Karachi local and intercity rates: Corolla, Civic, BR-V, Prado, Fortuner, Land Cruiser V8, Audi A6 & B6+ armored cars.',
      path: '/fleet',
    },
    services: {
      title: 'Car Rental Services | Chauffeur, Wedding, Corporate & Airport - PAK E DRIVE',
      description:
        'Book chauffeur-driven car rentals, decorated bridal wedding cars, VIP corporate fleet, airport transfers, and 14-seater Grand Cabin family travel across Pakistan.',
      path: '/services',
    },
    routes: {
      title: 'Intercity Routes & Motorway Fares | Karachi to Lahore & Islamabad',
      description:
        'Fixed-rate intercity highway & motorway chauffeur transfers from Karachi to Hyderabad, Sukkur, Multan, Faisalabad, Lahore, Rawalpindi, Islamabad & Northern Areas.',
      path: '/routes',
    },
    about: {
      title: 'About Us | PAK E DRIVE - Trusted Rent A Car in Karachi & Pakistan',
      description:
        'Learn about PAK E DRIVE (parkedrive.com), our 100% inspected vehicles, CNIC-verified chauffeurs, 5.0-star customer service, and 24/7 dispatch across Pakistan.',
      path: '/about',
    },
    contact: {
      title: 'Contact & 24/7 Booking Desk | PAK E DRIVE Karachi',
      description:
        'Contact PAK E DRIVE in Karachi via WhatsApp or phone (+92 315 2292493 / +92 300 2512201) for instant car rental quotes, airport pickups, and VIP protocol.',
      path: '/contact',
    },
    privacy: {
      title: 'Privacy Policy | PAK E DRIVE - Rent A Car Pakistan',
      description:
        'Official Privacy Policy for PAK E DRIVE covering customer booking verification, chauffeur safety standards, and data protection across Pakistan.',
      path: '/privacy-policy',
    },
  };

  useEffect(() => {
    const seo = PAGE_SEO[currentPage] || PAGE_SEO.home;
    document.title = seo.title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const currentOrigin =
      typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://parkedrive.com';
    const currentPath =
      typeof window !== 'undefined' && window.location.pathname ? window.location.pathname : seo.path;
    const canonicalUrl = `${currentOrigin}${currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '')}`;

    setMeta('meta[name="description"]', 'name', 'description', seo.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [currentPage]);

  // Force browser tab to immediately refresh favicon and discard old black square cache
  useEffect(() => {
    try {
      const links = document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']");
      const v = '20260914c';
      links.forEach((link) => {
        const url = new URL(link.href, window.location.origin);
        url.searchParams.set('v', v);
        link.href = url.toString();
      });
    } catch {
      // ignore
    }
  }, []);

  const handleNavigate = (page: NavPage) => {
    setCurrentPage(page);
    try {
      if (page === 'privacy') {
        window.history.pushState(null, '', '/privacy-policy');
      } else if (page === 'home') {
        window.history.pushState(null, '', '/');
      } else {
        window.history.pushState(null, '', `/${page}`);
      }
    } catch {
      // In sandboxed iframes or cross-origin environments, pushState can fail safely
    }
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // ignore
    }
  };

  const handleOpenBooking = (vehicleName?: string) => {
    if (vehicleName) {
      setPreselectedVehicle(vehicleName);
    }
    setIsBookingOpen(true);
  };

  const handleOpenSpecs = (vehicle: Vehicle) => {
    setSpecsVehicle(vehicle);
  };

  const handleCloseSpecs = () => {
    setSpecsVehicle(null);
  };

  return (
    <div className="min-h-screen bg-white text-[#222222] font-sans flex flex-col selection:bg-[#0D919C] selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Main Page Routing */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <div className="animate-fadeIn">
            {/* 1. Hero Carousel */}
            <HeroCarousel
              onOpenBooking={(vehicleName) => handleOpenBooking(vehicleName)}
              onSelectVehicle={(vehicle) => handleOpenBooking(vehicle.name)}
              onExploreFleet={() => handleNavigate('fleet')}
            />

            {/* 2. Interactive Booking Bar */}
            <BookingBar onOpenModal={() => handleOpenBooking()} />

            {/* 3. Trust Metrics Badges */}
            <TrustBadges />

            {/* 4. Verified Fleet & Rates Grid (preview) */}
            <FleetGrid
              limit={6}
              onOpenSpecs={handleOpenSpecs}
              onViewAllFleet={() => handleNavigate('fleet')}
            />

            {/* 5. Karachi Intercity Motorway Fares */}
            <RawalpindiRoutesSection />

            {/* 6. Express Highway Routes Section */}
            <RoutesSection
              isFullPage={false}
              onViewAllRoutes={() => handleNavigate('routes')}
              onOpenBooking={() => handleOpenBooking()}
            />

            {/* 7. 4-Step Booking Guide */}
            <HowToBook />

            {/* 8. Verified Testimonials & Google Rating */}
            <Testimonials />

            {/* 9. Final Call To Action Banner */}
            <CallToAction onOpenBooking={() => handleOpenBooking()} />
          </div>
        )}

        {currentPage === 'about' && (
          <AboutUsPage onOpenBooking={() => handleOpenBooking()} />
        )}

        {currentPage === 'fleet' && (
          <div className="animate-fadeIn">
            {/* Reusable Section Header Component */}
            <SectionHeader title="Our Fleet" currentPageName="Our Fleet" />

            <FleetGrid
              showSearchAndSort={true}
              onOpenSpecs={handleOpenSpecs}
            />
            <BulletproofSection
              onOpenSpecs={handleOpenSpecs}
              onOpenBooking={handleOpenBooking}
            />
            <Fleet3DShowroom
              onSelectVehicle={(vehicle) => handleOpenBooking(vehicle.name)}
              onOpenSpecs={handleOpenSpecs}
            />
            <CallToAction onOpenBooking={() => handleOpenBooking()} />
          </div>
        )}

        {currentPage === 'services' && (
          <div className="animate-fadeIn">
            <ServicesSection
              isFullPage={true}
              onOpenSpecs={handleOpenSpecs}
              onOpenBooking={() => handleOpenBooking()}
            />
            <CallToAction onOpenBooking={() => handleOpenBooking()} />
          </div>
        )}

        {currentPage === 'routes' && (
          <div className="animate-fadeIn">
            <RoutesSection
              isFullPage={true}
              onOpenBooking={() => handleOpenBooking()}
            />
            <RawalpindiRoutesSection />
            <CallToAction onOpenBooking={() => handleOpenBooking()} />
          </div>
        )}

        {currentPage === 'contact' && (
          <ContactPage />
        )}

        {currentPage === 'privacy' && (
          <PrivacyPolicyPage
            onBackToHome={() => handleNavigate('home')}
            onOpenBooking={() => handleOpenBooking()}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Vehicle Specs Modal */}
      <SpecsModal
        vehicle={specsVehicle}
        onClose={handleCloseSpecs}
      />

      {/* Booking Form Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialVehicle={preselectedVehicle}
      />

      {/* Floating 24/7 WhatsApp Button */}
      <FloatingWhatsApp />
    </div>
  );
}
