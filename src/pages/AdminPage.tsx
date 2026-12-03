import { useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SeoHead } from '../components/SeoHead';
import { AdminPuppiesTab } from './admin/AdminPuppiesTab';
import { AdminEnquiriesTab } from './admin/AdminEnquiriesTab';
import { AdminMediaParentsTab } from './admin/AdminMediaParentsTab';
import { AdminReviewsContentTab } from './admin/AdminReviewsContentTab';

type AdminTab = 'puppies' | 'enquiries' | 'media' | 'settings';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    gallery,
    isUsingDemoGallery,
    parents,
    isUsingDemoParents,
    contactSettings,
    pageContent,
    refreshPublicData,
    signInAdmin,
    signOutAdmin,
  } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTab>('puppies');
  const [authError, setAuthError] = useState<string | null>(null);

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInAdmin();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled or failed.');
    }
  };

  return (
    <>
      <SeoHead
        title="Breeder Administration | Labrador Retriever Puppies"
        description="Protected administrative dashboard for managing puppy photos, catalogue listings, enquiries, and website content."
        path="/admin"
        noIndex={true}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20">
        {!authReady ? (
          <div className="max-w-md mx-auto bg-[#F1ECE1] border border-[#E5DEC9] rounded-2xl p-8 text-center text-sm text-[#56635A]">
            Checking authentication status...
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto bg-white border border-[#E5DEC9] rounded-2xl p-8 space-y-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#EEF3EE] text-[#1C3A2B] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="font-serif text-2xl font-semibold text-[#1C3A2B]">
                Breeder Gallery &amp; Catalogue Admin
              </h1>
              <p className="text-sm text-[#3F4A43] leading-relaxed">
                Sign in with your authorised Google account to upload puppy photographs,
                manage your catalogue, and review enquiries.
              </p>
            </div>
            {authError && (
              <p className="text-xs text-[#7D2626] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg p-3">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleLogin}
              className="w-full px-5 py-3 rounded-lg bg-[#1C3A2B] text-[#FAF8F3] text-sm font-medium hover:bg-[#264D3A] transition-colors"
            >
              Sign in with Google
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-lg mx-auto bg-white border border-[#E5B8B8] rounded-2xl p-8 space-y-4 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#7D2626]">
              Access Restricted
            </h1>
            <p className="text-sm text-[#3F4A43]">
              Signed in as <strong>{user.email}</strong>, which does not have
              administrator permissions for this site.
            </p>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4CCB8] text-sm font-medium text-[#1E2420] hover:bg-[#F1ECE1]"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DEC9]">
              <div>
                <p className="text-xs font-medium text-[#6D523E]">
                  Protected Dashboard · {user.email}
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C3A2B]">
                  Gallery &amp; Catalogue Studio
                </h1>
              </div>

              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4CCB8] text-xs font-medium text-[#1E2420] hover:bg-[#F1ECE1] self-start sm:self-auto"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>

            <div
              role="tablist"
              aria-label="Administration sections"
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  { id: 'puppies', label: 'Puppy Catalogue & Photos' },
                  { id: 'media', label: 'General Gallery & Parents' },
                  { id: 'enquiries', label: 'Enquiries' },
                  { id: 'settings', label: 'Settings, Content & Reviews' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#1C3A2B] text-[#FAF8F3]'
                      : 'bg-white text-[#56635A] hover:text-[#1E2420] border border-[#E5DEC9]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'puppies' && (
              <AdminPuppiesTab
                contactSettings={contactSettings}
                onRefresh={refreshPublicData}
              />
            )}

            {activeTab === 'enquiries' && <AdminEnquiriesTab />}

            {activeTab === 'media' && (
              <AdminMediaParentsTab
                gallery={gallery}
                isUsingDemoGallery={isUsingDemoGallery}
                parents={parents}
                isUsingDemoParents={isUsingDemoParents}
                onRefresh={refreshPublicData}
              />
            )}

            {activeTab === 'settings' && (
              <AdminReviewsContentTab
                contactSettings={contactSettings}
                pageContent={pageContent}
                onRefresh={refreshPublicData}
              />
            )}
          </div>
        )}
      </section>
    </>
  );
}
