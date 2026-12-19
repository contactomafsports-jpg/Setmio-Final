import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp, PublicPage } from '../../context/AppContext';
import { usePublicLanguage } from '../../context/PublicLanguageContext';
import {
  CorporateContainer,
  CorporateEyebrow,
  CorporatePrimaryButton,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import { CORPORATE_CONTACT } from '../../config/corporateContact';
import { getCorporateCommon, getPagesCopy } from '../../locales/corporate';

export const ContactFAQView: React.FC<{ onBack?: () => void }> = ({ onBack: _onBack }) => {
  const { triggerDemoToast, setPublicPage } = useApp();
  const { publicLanguage: language } = usePublicLanguage();
  const common = getCorporateCommon(language);
  const copy = getPagesCopy(language).contact;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = copy.pageTitle;
    }
  }, [copy.pageTitle]);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEntityType, setFormEntityType] = useState('');
  const [formCourts, setFormCourts] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [rgpdAccepted, setRgpdAccepted] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  void _onBack;

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const corporateFaqs = copy.faq.items;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim());
    const phoneDigits = formPhone.replace(/\D/g, '');
    if (!emailValid) {
      setFormError(copy.form.errEmail);
      return;
    }
    if (phoneDigits.length < 7) {
      setFormError(copy.form.errPhone);
      return;
    }
    if (!formEntityType) {
      setFormError(copy.form.errEntity);
      return;
    }
    if (!rgpdAccepted) {
      setFormError(copy.form.errRgpd);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      triggerDemoToast(copy.form.toastTitle, copy.form.toastDesc, 'success');
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormEntityType('');
      setFormCourts('');
      setFormMessage('');
      setRgpdAccepted(false);
    }, 450);
  };

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. COMPACT HERO & SINGLE-LINE BREADCRUMB */}
      <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-7 sm:pt-4 sm:pb-11">
        <CorporateContainer className="space-y-5 sm:space-y-6">
          <nav aria-label={common.breadcrumbs.ariaLabel} className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0">
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/60 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {copy.breadcrumbCurrent}
            </span>
          </nav>

          <div className="max-w-3xl space-y-3.5">
            <CorporateEyebrow accent="lime">{copy.eyebrow}</CorporateEyebrow>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed max-w-2xl">
              {copy.subtitle}
            </p>
            <p className="pt-3 border-t border-slate-200/80 dark:border-white/[0.12] text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
              {copy.aiHintPre}
              <span className="font-semibold text-[#0B1A2D] dark:text-white">{copy.aiHintStrong}</span>
              {copy.aiHintPost}
            </p>
          </div>
        </CorporateContainer>
      </section>

      {/* 2. DIRECT CHANNELS + FORM & SIDEBAR */}
      <section className="py-10 sm:py-16 bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-slate-200/80 dark:border-white/[0.12]">
        <CorporateContainer className="space-y-8 sm:space-y-10">
          {/* Direct Channels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 flex flex-col justify-between space-y-5 min-w-0">
              <div className="space-y-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                  {copy.channels.sales.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  {copy.channels.sales.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.12] space-y-3 text-xs">
                <a
                  href={`mailto:${CORPORATE_CONTACT.emails.sales}`}
                  className="block font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline"
                >
                  {CORPORATE_CONTACT.emails.sales}
                </a>
                {CORPORATE_CONTACT.showPhones && (
                  <a
                    href={`tel:${CORPORATE_CONTACT.phones.sales.replace(/\s+/g, '')}`}
                    className="block text-slate-500 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] tabular-nums transition-colors"
                  >
                    {CORPORATE_CONTACT.phones.sales}
                  </a>
                )}
                <a
                  href={`mailto:${CORPORATE_CONTACT.emails.sales}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#0B1A2D] dark:border-white/[0.28] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] text-[#0B1A2D] dark:text-white hover:bg-[#0B1A2D]/5 dark:hover:bg-white/[0.16] dark:hover:border-white/[0.45] font-semibold text-xs transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.writeEmail}</span>
                </a>
              </div>
            </article>

            <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 flex flex-col justify-between space-y-5 min-w-0">
              <div className="space-y-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                  {copy.channels.support.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  {copy.channels.support.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.12] space-y-3 text-xs">
                <a
                  href={`mailto:${CORPORATE_CONTACT.emails.support}`}
                  className="block font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline"
                >
                  {CORPORATE_CONTACT.emails.support}
                </a>
                {CORPORATE_CONTACT.showPhones && (
                  <a
                    href={`tel:${CORPORATE_CONTACT.phones.main.replace(/\s+/g, '')}`}
                    className="block text-slate-500 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] tabular-nums transition-colors"
                  >
                    {CORPORATE_CONTACT.phones.main}
                  </a>
                )}
                <a
                  href={`mailto:${CORPORATE_CONTACT.emails.support}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#0B1A2D] dark:border-white/[0.28] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] text-[#0B1A2D] dark:text-white hover:bg-[#0B1A2D]/5 dark:hover:bg-white/[0.16] dark:hover:border-white/[0.45] font-semibold text-xs transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.writeEmail}</span>
                </a>
              </div>
            </article>

            <article className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-6 sm:p-7 flex flex-col justify-between space-y-5 min-w-0">
              <div className="space-y-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_14%,#0B1A2D)] dark:border dark:border-white/[0.18] text-[#B7F229] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#0B1A2D] dark:text-white font-display leading-snug">
                  {copy.channels.partners.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  {copy.channels.partners.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.12] space-y-3 text-xs">
                <a
                  href={`mailto:${CORPORATE_CONTACT.emails.partners}`}
                  className="block font-semibold text-[#0B1A2D] dark:text-[#B7F229] hover:underline"
                >
                  {CORPORATE_CONTACT.emails.partners}
                </a>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{CORPORATE_CONTACT.offices}</span>
                </div>
                <a
                  href={`mailto:${CORPORATE_CONTACT.emails.partners}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#0B1A2D] dark:border-white/[0.28] dark:bg-[color-mix(in_srgb,#FFFFFF_10%,#0B1A2D)] text-[#0B1A2D] dark:text-white hover:bg-[#0B1A2D]/5 dark:hover:bg-white/[0.16] dark:hover:border-white/[0.45] font-semibold text-xs transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.writeEmail}</span>
                </a>
              </div>
            </article>
          </div>

          {/* Form + Guarantees & Direct Phone Block */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_14px_34px_rgba(3,9,20,0.44)] space-y-6 min-w-0">
              <div className="space-y-2">
                <CorporateEyebrow accent="lime">{copy.form.eyebrow}</CorporateEyebrow>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
                  {copy.form.title}
                </h2>
              </div>

              {submitted && (
                <div className="p-4 rounded-xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-[#B7F229] dark:border-[#B7F229]/75 dark:shadow-[0_6px_18px_rgba(3,9,20,0.32)] flex items-start gap-3 text-xs sm:text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B1A2D] dark:text-white">
                      {copy.form.successTitle}
                    </div>
                    <p className="text-slate-600 dark:text-slate-200 mt-0.5">
                      {copy.form.successDesc}
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs mb-1.5"
                    >
                      {copy.form.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder={copy.form.namePlaceholder}
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 text-sm focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs mb-1.5"
                    >
                      {copy.form.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder={copy.form.emailPlaceholder}
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 text-sm focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs mb-1.5"
                    >
                      {copy.form.phoneLabel}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      placeholder={copy.form.phonePlaceholder}
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 text-sm tabular-nums focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-entity"
                      className="block text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs mb-1.5"
                    >
                      {copy.form.entityLabel}
                    </label>
                    <select
                      id="contact-entity"
                      required
                      value={formEntityType}
                      onChange={(e) => setFormEntityType(e.target.value)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white text-sm focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <option value="" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityPlaceholder}</option>
                      <option value="club" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.club}</option>
                      <option value="school" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.school}</option>
                      <option value="coach" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.coach}</option>
                      <option value="council" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.council}</option>
                      <option value="federation" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.federation}</option>
                      <option value="team" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.team}</option>
                      <option value="pro" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.pro}</option>
                      <option value="events" className="dark:bg-[#1B2B3E] dark:text-white">{copy.form.entityOptions.events}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-courts"
                    className="block text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs mb-1.5"
                  >
                    {copy.form.courtsLabel}
                  </label>
                  <input
                    id="contact-courts"
                    type="text"
                    placeholder={copy.form.courtsPlaceholder}
                    value={formCourts}
                    onChange={(e) => setFormCourts(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 text-sm focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[#0B1A2D] dark:text-slate-200 font-semibold text-xs mb-1.5"
                  >
                    {copy.form.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder={copy.form.messagePlaceholder}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-3xl bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_13%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] text-[#0B1A2D] dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 text-sm focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none"
                  />
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="rgpd-contact"
                    required
                    checked={rgpdAccepted}
                    onChange={(e) => setRgpdAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 dark:border-white/[0.28] accent-[#0B1A2D] dark:accent-[#B7F229] cursor-pointer"
                  />
                  <label htmlFor="rgpd-contact" className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed cursor-pointer">
                    {copy.form.rgpdPre}
                    <a
                      href="/legal?tab=notice"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        navigate('/legal?tab=notice', 'legal');
                      }}
                      className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] underline underline-offset-2"
                    >
                      {copy.form.rgpdNotice}
                    </a>
                    {copy.form.rgpdMid}
                    <a
                      href="/legal?tab=privacy"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        navigate('/legal?tab=privacy', 'legal');
                      }}
                      className="font-semibold text-[#0B1A2D] dark:text-[#B7F229] underline underline-offset-2"
                    >
                      {copy.form.rgpdPrivacy}
                    </a>
                    {copy.form.rgpdPost}
                  </label>
                </div>

                <CorporatePrimaryButton
                  type="submit"
                  disabled={isSubmitting}
                  icon={<Send className="w-4 h-4 shrink-0" />}
                  className="w-full rounded-full"
                >
                  {isSubmitting ? copy.form.submitting : copy.form.submit}
                </CorporatePrimaryButton>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-6 min-w-0">
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1A2D] dark:text-white font-display">
                  <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{copy.guarantees.title}</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-200">
                  {copy.guarantees.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {CORPORATE_CONTACT.showPhones && (
                <div className="p-6 sm:p-7 rounded-2xl bg-[#0B1A2D] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] text-white border border-[#1A314D] dark:border-white/[0.22] dark:shadow-[0_20px_50px_rgba(3,9,20,0.56)] space-y-4">
                  <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B7F229]">
                    <span className="h-[2px] w-4 bg-[#B7F229]" aria-hidden="true" />
                    <span>{copy.phoneBlock.eyebrow}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 dark:text-slate-200 leading-relaxed">
                    {copy.phoneBlock.desc}
                  </p>
                  <a
                    href={`tel:${CORPORATE_CONTACT.phones.main.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-xl border border-[#244163] dark:border-white/[0.24] bg-[#0E2239] dark:bg-[color-mix(in_srgb,#FFFFFF_18%,#0B1A2D)] hover:border-[#B7F229]/70 dark:shadow-[0_6px_18px_rgba(3,9,20,0.34)] px-5 py-2.5 text-sm font-mono font-bold text-white hover:text-[#B7F229] transition-colors duration-150 motion-reduce:transition-none tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#B7F229] shrink-0" />
                    <span>{CORPORATE_CONTACT.phones.main}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </CorporateContainer>
      </section>

      {/* 3. FAQS */}
      <section className="py-12 sm:py-16">
        <CorporateContainer className="space-y-6 sm:space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <CorporateEyebrow accent="lime">{copy.faq.eyebrow}</CorporateEyebrow>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2D] dark:text-white font-display tracking-tight">
              {copy.faq.title}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.15] bg-[#F7F9FC] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] divide-y divide-slate-200/80 dark:divide-white/[0.12] overflow-hidden">
            {corporateFaqs.map((faq, idx) => {
              const isOpen = activeFAQ === idx;
              const panelId = `contact-faq-panel-${idx}`;
              const triggerId = `contact-faq-trigger-${idx}`;

              return (
                <div key={faq.q}>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setActiveFAQ(isOpen ? null : idx)}
                    className="w-full min-h-[56px] px-5 sm:px-6 py-4 text-start flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#0B1A2D] dark:text-white hover:bg-white/70 dark:hover:bg-white/[0.06] transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                  >
                    <span className="leading-snug">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                        isOpen ? 'rotate-180 text-[#0B1A2D] dark:text-[#B7F229]' : 'text-slate-400 dark:text-slate-300'
                      }`}
                    />
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed max-w-3xl">
                        {faq.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CorporateContainer>
      </section>
    </div>
  );
};

export default ContactFAQView;
