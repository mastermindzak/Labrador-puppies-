/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { SiteDataProvider } from './context/SiteDataContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PuppiesPage } from './pages/PuppiesPage';
import { PuppyDetailPage } from './pages/PuppyDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { HealthCarePage } from './pages/HealthCarePage';
import { AdoptionProcessPage } from './pages/AdoptionProcessPage';
import { PuppyApplicationPage } from './pages/PuppyApplicationPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
      <h1 className="font-serif text-4xl font-semibold text-[#1C3A2B]">Page Not Found</h1>
      <p className="text-base text-[#3F4A43]">
        The page you requested could not be found. Explore our Labrador puppies or return
        home.
      </p>
      <div className="flex justify-center gap-4">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium"
        >
          Return Home
        </Link>
        <Link
          to="/puppies"
          className="px-5 py-2.5 rounded-lg border border-[#C9BFA8] text-[#1E2420] text-sm font-medium"
        >
          Browse Puppies
        </Link>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <SiteDataProvider>
          <ScrollToTop />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/puppies" element={<PuppiesPage />} />
              <Route path="/puppies/:slug" element={<PuppyDetailPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/health-and-care" element={<HealthCarePage />} />
              <Route path="/adoption-process" element={<AdoptionProcessPage />} />
              <Route path="/puppy-application" element={<PuppyApplicationPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </SiteDataProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
