import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  Baby,
  Wifi,
  Plane,
  UserPlus,
  CarFront,
  Check,
  MessageCircle,
  Tag
} from 'lucide-react';
import { formatMAD, formatWhatsAppUrl } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

function pickServiceIcon(label = '') {
  const s = label.toLowerCase();
  if (s.includes('siège') || s.includes('siege') || s.includes('bébé') || s.includes('enfant')) return Baby;
  if (s.includes('gps') || s.includes('wifi') || s.includes('wi-fi') || s.includes('4g')) return Wifi;
  if (s.includes('aéroport') || s.includes('aeroport') || s.includes('livraison') || s.includes('hôtel') || s.includes('hotel')) return Plane;
  if (s.includes('conducteur') || s.includes('chauffeur')) return UserPlus;
  if (s.includes('assurance') || s.includes('franchise') || s.includes('protection')) return ShieldCheck;
  if (s.includes('nettoyage') || s.includes('vip') || s.includes('premium')) return Sparkles;
  return CarFront;
}

export default function ServicesPricingSection({
  extras = [],
  whatsapp = '06 77 11 52 11',
  siteName = 'mediroc car'
}) {
  const { t } = useLanguage();
  return (
    <section
      id="tarifs"
      className="relative overflow-hidden bg-[#F5F5F4] border-y border-[#E5E5E5] py-20 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="reveal flex flex-col md:flex-row md:items-end justify-between gap-5 mb-12">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
              <Tag className="w-3.5 h-3.5" /> {t.pricing.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
              {t.pricing.title}
            </h2>
          </div>
          <p className="text-sm text-neutral-600 max-w-md leading-relaxed">
            {t.pricing.subtitle}
          </p>
        </div>

        {/* Empty state when admin has not yet added any service */}
        {extras.length === 0 ? (
          <div className="reveal card-kinetic bg-white rounded-[28px] border border-[#E5E5E5] p-10 sm:p-12 text-center shadow-[0_10px_32px_rgba(10,10,10,0.04)]">
            <div className="w-14 h-14 rounded-2xl bg-[#0A0A0A] text-[#FF5A1F] flex items-center justify-center mx-auto mb-4 shadow-md">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#0A0A0A]">
              {t.pricing.emptyTitle}
            </h3>
            <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
              {t.pricing.emptyDesc}
            </p>
            <a
              href={formatWhatsAppUrl(
                whatsapp,
                `Bonjour ${siteName}, je souhaite connaître les tarifs de vos services additionnels (livraison, siège bébé, conducteur supplémentaire, etc.).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-liquid-orange mt-6 inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold"
            >
              <MessageCircle className="w-4 h-4 relative z-10" />
              <span className="relative z-10">{t.pricing.emptyCta}</span>
            </a>
          </div>
        ) : (
          <>
            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {extras.map((ext, idx) => {
                const Icon = pickServiceIcon(ext.label);
                const price = Number(ext.pricePerDay || 0);
                const isFree = price <= 0;
                const waHref = formatWhatsAppUrl(
                  whatsapp,
                  `Bonjour ${siteName}, je souhaite ajouter le service « ${ext.label} » (${isFree ? 'Gratuit' : `${formatMAD(price)} / jour`}).`
                );

                return (
                  <article
                    key={ext.id}
                    className={`reveal reveal-delay-${(idx % 3) + 1} card-kinetic group bg-white rounded-[24px] border border-[#E5E5E5] hover:border-[#FF5A1F]/40 p-6 flex flex-col justify-between shadow-[0_4px_18px_rgba(10,10,10,0.03)] hover:shadow-[0_22px_50px_rgba(10,10,10,0.1)] hover:-translate-y-1.5 transition-all duration-300`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-5">
                        <div className="w-12 h-12 rounded-2xl bg-[#0A0A0A] group-hover:bg-[#FF5A1F] text-[#FF7A45] group-hover:text-white flex items-center justify-center transition-colors duration-300 shadow-sm shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>

                        <div className="text-right rtl:text-left">
                          {isFree ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold ring-1 ring-emerald-600/20">
                              <Check className="w-3.5 h-3.5" /> {t.pricing.included}
                            </span>
                          ) : (
                            <div className="leading-tight" dir="ltr">
                              <span className="font-display text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                                {formatMAD(price).replace(' MAD', '')}
                              </span>
                              <span className="text-xs font-bold text-[#FF5A1F] ml-1">MAD</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <h3 className="font-display text-lg font-extrabold text-[#0A0A0A] group-hover:text-[#FF5A1F] transition-colors">
                        {ext.label}
                      </h3>
                      <p className="text-sm text-neutral-500 mt-2 leading-relaxed">
                        {ext.description || t.pricing.defaultDesc}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A1F]" />
                        {t.pricing.availableBadge}
                      </span>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-liquid-dark inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5 relative z-10" />
                        <span className="relative z-10">{t.pricing.add}</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Concierge reassurance strip */}
            <div className="reveal mt-8 rounded-2xl bg-[#0A0A0A] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FF5A1F]/20 text-[#FF7A45] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <p className="text-xs sm:text-sm text-white/85">
                  <strong className="text-white">{t.pricing.bannerBold}</strong> {t.pricing.bannerRest}
                </p>
              </div>
              <a
                href={formatWhatsAppUrl(
                  whatsapp,
                  `Bonjour ${siteName}, j'ai une question concernant les tarifs de vos services additionnels.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-liquid-orange inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{t.pricing.quoteCta}</span>
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
