import React from 'react';
import { Megaphone, Calendar, Pin, ArrowRight, MessageCircle } from 'lucide-react';
import { ANNOUNCEMENT_CATEGORY_STYLES, formatDateFR, formatWhatsAppUrl, openWhatsAppDirect } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

export default function AnnouncementsSection({ announcements = [], whatsapp = '06 77 11 52 11', siteName = 'mediroc car' }) {
  const { t } = useLanguage();
  if (!announcements.length) return null;

  return (
    <section id="annonces" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8 scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FF5A1F]">
            <Megaphone className="w-3.5 h-3.5" /> {t.announcements.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] tracking-tight mt-1.5">
            {t.announcements.title}
          </h2>
        </div>
        <p className="text-sm text-slate-500 max-w-sm">
          {t.announcements.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {announcements.map((item) => {
          const catStyle =
            ANNOUNCEMENT_CATEGORY_STYLES[item.category] || ANNOUNCEMENT_CATEGORY_STYLES.Actualité;
          const waHref = formatWhatsAppUrl(
            whatsapp,
            `Bonjour ${siteName}, je suis intéressé(e) par l'annonce : « ${item.title} ».`
          );

          return (
            <article
              key={item.id}
              className="card-kinetic group bg-white rounded-[24px] border border-[#E5E5E5] overflow-hidden flex flex-col shadow-[0_2px_12px_rgba(10,10,10,0.03)] hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
            >
              {item.image && (
                <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {item.pinned && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0A0A0A]/85 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider">
                      <Pin className="w-3 h-3 text-[#FF7A45]" /> {t.announcements.pinned}
                    </span>
                  )}
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ring-1 ${catStyle.bg} ${catStyle.text} ${catStyle.ring}`}
                  >
                    {item.category || 'Actualité'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {formatDateFR(item.date || item.createdAt)}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#0A0A0A] leading-snug group-hover:text-[#FF5A1F] transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed flex-1">
                  {item.content}
                </p>

                <div className="mt-5 pt-4 border-t border-[#F0F0EE] flex items-center justify-between gap-3">
                  {item.ctaText && item.ctaLink ? (
                    <a
                      href={item.ctaLink}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A0A0A] hover:text-[#FF5A1F] transition-colors"
                    >
                      {item.ctaText}
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-medium">{t.announcements.activeOffer}</span>
                  )}

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => openWhatsAppDirect(e, waHref)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#25D366]/10 hover:bg-[#25D366] text-[#128C43] hover:text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {t.announcements.whatsapp}
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
