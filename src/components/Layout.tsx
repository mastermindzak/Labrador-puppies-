import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { PER_VERIFICATION_URL } from '../firebase';

const NAV_LINKS = [
  { to: '/puppies', label: 'Puppies' },
  { to: '/about', label: 'About Us' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/health-and-care', label: 'Puppy Care' },
  { to: '/adoption-process', label: 'Adoption' },
  { to: '/puppy-application', label: 'Application' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { contactSettings, isAdmin } = useSiteData();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1E2420]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1C3A2B] whitespace-nowrap shrink-0"
          >
            Labrador Retriever Puppies
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#56635A]"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#1C3A2B] border-[#1C3A2B]'
                      : 'border-transparent hover:text-[#1C3A2B] hover:border-[#1C3A2B]/30'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors whitespace-nowrap shrink-0"
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5DEC9] text-[#1C3A2B] hover:bg-[#F1ECE1] transition-colors"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-[#E5DEC9] bg-[#FAF8F3] px-4 py-4 space-y-1"
          >
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-medium text-[#1E2420] hover:bg-[#F1ECE1]"
            >
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-medium text-[#1E2420] hover:bg-[#F1ECE1]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-medium bg-[#1C3A2B] text-[#FAF8F3] mt-2 text-center"
            >
              Contact Us
            </Link>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#1C3A2B] text-[#FAF8F3] border-t border-[#142A1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FAF8F3]/15">
            <div className="md:col-span-5 space-y-4">
              <p className="font-serif text-xl font-semibold text-[#FAF8F3]">
                Labrador Retriever Puppies
              </p>
              <p className="text-sm text-[#FAF8F3]/80 leading-relaxed max-w-md">
                Raising Chocolate, Yellow, and Black Labrador Retriever companions in{' '}
                {contactSettings.locationLabel || 'Victoria, Australia'} with thoughtful care,
                home socialisation, and Victorian Pet Exchange Register transparency.
              </p>
              <p className="text-xs text-[#FAF8F3]/70">
                {contactSettings.locationLabel || 'Victoria, Australia'}
                {contactSettings.defaultSourceNumber && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>
                      PER Source:{' '}
                      <span className="font-mono">{contactSettings.defaultSourceNumber}</span>
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h2 className="text-xs font-semibold tracking-wider text-[#E5DEC9]">Explore</h2>
              <ul className="space-y-2 text-sm text-[#FAF8F3]/85">
                <li>
                  <Link to="/puppies" className="hover:text-white underline-offset-4 hover:underline">
                    Available Puppies
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white underline-offset-4 hover:underline">
                    About Us &amp; Our Labradors
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="hover:text-white underline-offset-4 hover:underline">
                    Our Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/health-and-care" className="hover:text-white underline-offset-4 hover:underline">
                    Health &amp; Puppy Care
                  </Link>
                </li>
                <li>
                  <Link to="/adoption-process" className="hover:text-white underline-offset-4 hover:underline">
                    Adoption Process
                  </Link>
                </li>
                <li>
                  <Link to="/puppy-application" className="hover:text-white underline-offset-4 hover:underline">
                    Puppy Application
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h2 className="text-xs font-semibold tracking-wider text-[#E5DEC9]">
                Enquiries &amp; Compliance
              </h2>
              <ul className="space-y-2 text-sm text-[#FAF8F3]/85">
                <li>
                  <Link to="/contact" className="hover:text-white underline-offset-4 hover:underline">
                    Submit an Enquiry
                  </Link>
                </li>
                {contactSettings.email && (
                  <li>
                    <a
                      href={`mailto:${contactSettings.email}`}
                      className="hover:text-white underline-offset-4 hover:underline"
                    >
                      {contactSettings.email}
                    </a>
                  </li>
                )}
                {contactSettings.phone && (
                  <li>
                    <a
                      href={`tel:${contactSettings.phone.replace(/\s+/g, '')}`}
                      className="hover:text-white underline-offset-4 hover:underline"
                    >
                      {contactSettings.phone}
                    </a>
                  </li>
                )}
                {contactSettings.facebookUrl && (
                  <li>
                    <a
                      href={contactSettings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white underline-offset-4 hover:underline"
                    >
                      Facebook Page
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={PER_VERIFICATION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    Victorian Pet Exchange Register
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FAF8F3]/70">
            <p>
              &copy; {new Date().getFullYear()} Labrador Retriever Puppies · Victoria, Australia
            </p>
            <Link
              to="/admin"
              className="text-[#FAF8F3]/70 hover:text-white underline-offset-4 hover:underline"
            >
              {isAdmin ? 'Admin Dashboard' : 'Breeder Administration'}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
