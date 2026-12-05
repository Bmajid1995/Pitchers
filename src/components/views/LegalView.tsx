import React, { useEffect } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { LegalSection } from '../../types';

interface LegalViewProps {
  activeTab: LegalSection;
  onTabChange: (tab: LegalSection) => void;
  onBack: () => void;
}

const LEGAL_SECTIONS: { id: LegalSection; label: string; title: string; subtitle: string }[] = [
  {
    id: 'terms',
    label: 'Terms',
    title: 'Terms and Conditions',
    subtitle: 'Governing your use of the Pitchers platform, accounts, content, and services.',
  },
  {
    id: 'privacy',
    label: 'Privacy',
    title: 'Privacy Policy',
    subtitle: 'How Pitchers, Inc collects, protects, uses, and lets you control your personal data.',
  },
  {
    id: 'code-of-conduct',
    label: 'Code of Conduct',
    title: 'Code of Conduct',
    subtitle: 'Community standards keeping Pitchers welcoming, respectful, and harassment-free.',
  },
  {
    id: 'content-policies',
    label: 'Content Policies',
    title: 'Content Policies',
    subtitle: 'Publishing standards, prohibited material, and intellectual property protections.',
  },
];

export const LegalView: React.FC<LegalViewProps> = ({
  activeTab,
  onTabChange,
  onBack,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const currentMeta = LEGAL_SECTIONS.find((s) => s.id === activeTab) || LEGAL_SECTIONS[0];

  return (
    <div className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 pt-6 pb-16">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start">
        
        {/* ========================================================
            LEFT SIDEBAR: Legal Navigation (Matches Screenshot)
            ======================================================== */}
        <aside className="w-full lg:w-[250px] shrink-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="bg-white dark:bg-[#111216] border border-slate-200/90 dark:border-neutral-800/90 rounded-2xl p-3.5 shadow-2xs space-y-3">
            <div className="px-3 pt-1">
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white tracking-tight">
                Legal
              </h2>
            </div>

            <nav className="space-y-1" aria-label="Legal sections">
              {LEGAL_SECTIONS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/12 text-emerald-700 dark:bg-[#0D2B1D] dark:text-[#10B981] font-semibold'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/50 font-medium'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to App</span>
          </button>
        </aside>

        {/* ========================================================
            RIGHT COLUMN: Document Reader
            ======================================================== */}
        <div className="flex-1 w-full min-w-0 max-w-3xl space-y-5">
          {/* Breadcrumb & Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
              <span>Legal</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-neutral-900 dark:text-white">
                {currentMeta.label}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-neutral-800">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                  {currentMeta.title}
                </h1>
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                  {currentMeta.subtitle}
                </p>
              </div>
              <span className="text-[11px] font-medium text-neutral-400 shrink-0">
                Effective 2026 · Pitchers, Inc
              </span>
            </div>
          </div>

          {/* Document Body Card */}
          <article className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6 text-xs sm:text-[13.5px] text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {activeTab === 'terms' && (
              <>
                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    1. Introduction
                  </h2>
                  <p>
                    Welcome to Pitchers (“Company”, “we”, “our”, “us”). These Terms and Conditions (“Terms”, “Terms of Service”) govern your use of our website, web application, and related services (together, “Service”) operated by Pitchers, Inc.
                  </p>
                  <p>
                    Our Privacy Policy, Code of Conduct, and Content Policies also govern your use of our Service and explain how we collect, safeguard, and disclose information that results from your use of our pages. Your agreement with us includes these Terms, our Privacy Policy, our Code of Conduct, and our Content Policies (“Agreements”). By accessing or using the Service, you acknowledge that you have read, understood, and agree to be bound by these Agreements.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    2. Communications
                  </h2>
                  <p>
                    By creating an account on our Service, you agree to receive communications including newsletters, product updates, and announcements from Pitchers. You may opt out of receiving promotional emails at any time via your account Settings or by clicking the unsubscribe link in any email. However, you cannot opt out of essential system-generated notifications required to keep your account safe, private, and secure (such as password resets, security alerts, and policy updates).
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    3. Accounts & Real Identity
                  </h2>
                  <p>
                    When you create an account with us, you guarantee that the information you provide is accurate, complete, and current at all times. To preserve a credible founder and builder community, individual accounts must reflect your real name and authentic profile portrait rather than company names or impersonated identities. You are responsible for safeguarding your account credentials and for all activity under your account.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    4. Content & Ownership
                  </h2>
                  <p>
                    Our Service allows you to publish, link, store, share, and make available pitches, articles, company pages, job postings, comments, and media (“Content”). You retain full ownership of all Content you submit or display on the Service, and you grant Pitchers, Inc a limited, non-exclusive license to host, display, and distribute your Content solely in connection with operating and improving the Service.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    5. Prohibited Uses
                  </h2>
                  <p>
                    You agree to use the Service only for lawful purposes and in accordance with these Terms. You must not:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Use the Service in any way that violates applicable local, national, or international law.</li>
                    <li>Impersonate Pitchers, Inc, a Pitchers employee, another user, or any startup or investor organization.</li>
                    <li>Publish articles, posts, or listings primarily for spam, automated scraping, or backlink/SEO farming.</li>
                    <li>Introduce viruses, trojans, or attempt unauthorized access to any servers or user data.</li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    6. Intellectual Property & Copyright Policy (DMCA)
                  </h2>
                  <p>
                    The Service and its original software, visual design, features, and trademarks are and will remain the exclusive property of Pitchers, Inc and its licensors. We respect intellectual property rights and respond promptly to valid copyright infringement notices and counter-notifications sent to{' '}
                    <span className="font-semibold text-neutral-900 dark:text-white">support@pitchers.io</span>.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    7. Links to Other Web Sites
                  </h2>
                  <p>
                    Our Service may contain links to external websites or third-party resources not owned or controlled by Pitchers, Inc. We assume no responsibility for the content, privacy practices, or availability of third-party websites.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    8. Disclaimer of Warranty
                  </h2>
                  <p>
                    These Services are provided by Pitchers, Inc on an “as is” and “as available” basis. To the fullest extent permitted by law, Pitchers, Inc expressly disclaims all warranties of any kind, whether express, implied, or statutory, including implied warranties of merchantability, fitness for a particular purpose, non-infringement, and uninterrupted or error-free operation.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    9. Limitation of Liability
                  </h2>
                  <p>
                    Except as prohibited by law, Pitchers, Inc and its directors, employees, partners, and affiliates shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your access to or use of the Service or interactions with other users.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    10. Termination & Amendments
                  </h2>
                  <p>
                    We reserve the right to suspend or terminate your account immediately, without prior notice, for any breach of these Terms, our Code of Conduct, or our Content Policies. We may revise these Terms from time to time by updating this page; continued use of the Service after revisions take effect constitutes your acceptance of the updated Terms.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    11. Governing Law & Contact Us
                  </h2>
                  <p>
                    These Terms shall be governed by applicable law without regard to conflict-of-law principles. For questions regarding these Terms or legal inquiries, please contact us at{' '}
                    <span className="font-semibold text-neutral-900 dark:text-white">support@pitchers.io</span>.
                  </p>
                </section>
              </>
            )}

            {activeTab === 'privacy' && (
              <>
                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    1. Introduction & Data Controller
                  </h2>
                  <p>
                    Pitchers, Inc (“us”, “we”, or “our”) operates the Pitchers platform and acts as the Data Controller responsible for the personal data you share when using our website, community tools, and services. This Privacy Policy explains what data we collect, how we use it, and the controls available to you.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    2. Definitions & Information We Collect
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Personal Data:</strong> Information about a living individual who can be identified from that data, including your name, handle, email address, work experience, education, skills, and startup profile details.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Usage Data:</strong> Information collected automatically when using the Service, such as page interactions, session duration, and diagnostic logs.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Cookies & Local Storage:</strong> Small files stored in your browser to preserve your theme preference, saved bookmarks, drafts, and session continuity.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    3. How We Use Collected Data
                  </h2>
                  <p>
                    We process data solely to deliver and improve Pitchers—including displaying your founder profile, matching you with startup roles and connections, powering messaging, delivering security alerts, and preventing fraud or spam.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    4. Visibility & Privacy Controls
                  </h2>
                  <p>
                    You control who can see your email address, phone number, website, and profile activity directly from{' '}
                    <strong className="text-neutral-900 dark:text-white">Settings → Safety & Privacy</strong>. We never sell your personal profile information or private messages to third-party advertisers.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    5. Data Retention, Export & Contact
                  </h2>
                  <p>
                    You may export your profile resume or request account deactivation or permanent deletion at any time in Account Settings. For privacy questions or data requests, email{' '}
                    <span className="font-semibold text-neutral-900 dark:text-white">support@pitchers.io</span>.
                  </p>
                </section>
              </>
            )}

            {activeTab === 'code-of-conduct' && (
              <>
                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    1. Our Pledge
                  </h2>
                  <p>
                    Pitchers is dedicated to maintaining a respectful, inclusive, and harassment-free professional environment for founders, designers, engineers, operators, and investors—regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, religion, or sexual orientation.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    2. Expected Behavior
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Use welcoming, constructive, and inclusive language across pitches, articles, comments, and direct messages.</li>
                    <li>Respect differing viewpoints, early-stage experiments, and diverse creative backgrounds.</li>
                    <li>Give and gracefully accept constructive feedback focused on products, design, and execution rather than personal attacks.</li>
                    <li>Show empathy toward fellow builders and honor community confidentiality when requested.</li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    3. Unacceptable Behavior
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Sexualized language, imagery, or unwelcome sexual attention or advances of any kind.</li>
                    <li>Trolling, insulting or derogatory remarks, and personal or political attacks.</li>
                    <li>Public or private harassment, intimidation, or stalking.</li>
                    <li>Doxxing—publishing another member’s private information (such as physical or email addresses) without explicit permission.</li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    4. Scope & Enforcement
                  </h2>
                  <p>
                    This Code of Conduct applies across all Pitchers spaces, company pages, events, and direct communications. Violations may be reported to{' '}
                    <span className="font-semibold text-neutral-900 dark:text-white">support@pitchers.io</span> and may result in content removal, temporary restriction, or permanent account suspension.
                  </p>
                </section>
              </>
            )}

            {activeTab === 'content-policies' && (
              <>
                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    1. Content Standards Overview
                  </h2>
                  <p>
                    Pitchers enables founders and creators to share authentic venture updates, editorial perspectives, open roles, and product launches. All public and shared content must follow these Content Policies to keep the network trustworthy and safe.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    2. Prohibited Content Categories
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Illegal Content:</strong> Material that promotes unlawful acts, fraud, or violates statutory regulations.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Intellectual Property Abuse:</strong> Content that infringes third-party copyrights or trademarks, or promotes counterfeit goods.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Dangerous or Derogatory Material:</strong> Hate speech, threats of violence, or content inciting harm against individuals or groups.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Misrepresentative & Deceptive Content:</strong> Fabricated traction metrics, manipulated media, phishing links, or misleading investment solicitations.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Spam & SEO Farming:</strong> Automated promotional blasts, repetitive low-effort articles built solely for backlinks, or fake job listings.
                    </li>
                    <li>
                      <strong className="text-neutral-900 dark:text-white">Sexually Explicit Content & Exploitation:</strong> Pornography, compensated sexual services, or any form of exploitation.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    3. Reporting & Moderation
                  </h2>
                  <p>
                    Pitchers, Inc reserves the right to review, restrict, or remove any content that violates these policies. To report policy violations or submit an appeal, please contact{' '}
                    <span className="font-semibold text-neutral-900 dark:text-white">support@pitchers.io</span>.
                  </p>
                </section>
              </>
            )}
          </article>

          {/* Bottom Legal Section Quick Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-neutral-500">
            <span>© 2026 Pitchers, Inc. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-3">
              {LEGAL_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onTabChange(s.id)}
                  className={`cursor-pointer transition-colors ${
                    activeTab === s.id
                      ? 'font-bold text-neutral-900 dark:text-white'
                      : 'hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
