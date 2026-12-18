import React from 'react';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { formatWhatsAppUrl, openWhatsAppDirect } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ settings, agencyCount = 0 }) {
  const { t } = useLanguage();
  const address = settings?.address || '148 Boulevard Mohammed V, Beni Mellal, Maroc';
  const phone = settings?.phone || '+212 5 23 48 90 12';
  const whatsapp = settings?.whatsapp || '06 77 11 52 11';
  const email = settings?.email || 'contact@atlasdrive.ma';
  const footerNote = settings?.footerNote || t.footer.noteFallback(agencyCount);

  return (
    <footer className="bg-[#0A0A0A] text-white pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 pb-12 border-b border-white/10">
          <div className="space-y-4">
            <BrandLogo
              light
              siteName={settings?.siteName || 'AtlasDrive'}
              tagline={settings?.tagline || 'Location Premium'}
              logoUrl={settings?.logoUrl || ''}
            />
            <p className="text-sm text-white/60 leading-relaxed max-w-sm">{footerNote}</p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {t.footer.activeSupport}
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white/90 mb-4">
              {t.footer.navigation}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              <li><a href="#flotte" className="hover:text-white transition-colors">{t.footer.navFleet}</a></li>
              <li><a href="#tarifs" className="hover:text-white transition-colors">{t.footer.navPricing}</a></li>
              <li><a href="#annonces" className="hover:text-white transition-colors">{t.footer.navAnnouncements}</a></li>
              <li><a href="#agences" className="hover:text-white transition-colors">{t.footer.navAgencies}</a></li>
              <li><a href="#reclamation" className="hover:text-white transition-colors">{t.footer.navComplaint}</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">{t.footer.navFaq}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white/90 mb-4">
              {t.footer.contact}
            </h4>
            <ul className="space-y-3 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF5A1F] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FF5A1F] shrink-0" />
                <span dir="ltr">{phone}</span>
              </li>
              <li>
                <a
                  href={formatWhatsAppUrl(whatsapp, `Bonjour ${settings?.siteName || 'AtlasDrive'}, je souhaite vous contacter.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) =>
                    openWhatsAppDirect(
                      e,
                      formatWhatsAppUrl(whatsapp, `Bonjour ${settings?.siteName || 'AtlasDrive'}, je souhaite vous contacter.`)
                    )
                  }
                  className="inline-flex items-center gap-2.5 text-[#25D366] hover:text-[#4AE583] font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp : <span dir="ltr">{whatsapp}</span></span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FF5A1F] shrink-0" />
                <span dir="ltr">{email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <p>{t.footer.rights(new Date().getFullYear(), settings?.siteName || 'AtlasDrive')}</p>
          <p>{t.footer.legal}</p>
        </div>
      </div>
    </footer>
  );
}
