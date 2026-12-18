import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'mediroc_home_lang';
export const SUPPORTED_LANGS = [
  { code: 'fr', short: 'FR', label: 'Français', native: 'Français', dir: 'ltr' },
  { code: 'en', short: 'EN', label: 'English', native: 'English', dir: 'ltr' },
  { code: 'ar', short: 'عربي', label: 'Arabic', native: 'العربية', dir: 'rtl' }
];

const TRANSLATIONS = {
  fr: {
    nav: {
      fleet: 'Notre Flotte',
      pricing: 'Services & Tarifs',
      announcements: 'Annonces',
      agencies: 'Agences',
      complaint: 'Réclamation',
      faq: 'FAQ',
      admin: 'Admin',
      adminSpace: 'Espace Admin',
      adminDashboard: 'Tableau de bord Admin',
      logout: 'Se déconnecter',
      reserve: 'Réserver',
      reserveNow: 'Réserver maintenant',
      language: 'Langue'
    },
    hero: {
      badgeFallback: (n) => `${n} Agence(s) au Maroc`,
      titleLine1: 'Louez l’excellence,',
      titleAccent: 'roulez sans limites.',
      subtitle:
        'De la citadine agile au SUV de prestige, réservez en quelques secondes un véhicule récent avec assurance tous risques, entretien suivi et assistance 24h/24.',
      cta: 'Explorer la flotte',
      secondaryCta: (n) => `Nos ${n} agences`,
      ratingLabel: '+1 200 avis vérifiés',
      availableLabel: 'Disponibles',
      supportValue: '24h/24',
      supportLabel: 'Assistance routière',
      insuranceBadge: 'Assurance Incluse',
      expressNote: 'Réservation express · 7j/7'
    },
    search: {
      city: 'Ville de départ',
      allAgencies: 'Toutes les agences',
      pickup: 'Retrait',
      dropoff: 'Retour',
      category: 'Catégorie',
      allCategories: 'Toutes catégories',
      submit: 'Rechercher'
    },
    marquee: (wa) => [
      'Assurance tous risques incluse',
      'Véhicules récents & révisés',
      'Assistance routière 24h/24',
      'Annulation flexible 24h',
      `WhatsApp direct · ${wa}`,
      'Tarifs transparents en MAD',
      'Livraison rapide en agence'
    ],
    fleet: {
      eyebrow: 'Catalogue en temps réel',
      title: 'Notre flotte sélectionnée',
      subtitle:
        'Chaque véhicule est révisé avant remise et synchronisé en direct avec notre console de gestion de flotte.',
      searchPlaceholder: 'Rechercher un modèle...',
      sortFeatured: (name) => `Sélection ${name}`,
      sortPriceAsc: 'Prix croissant',
      sortPriceDesc: 'Prix décroissant',
      sortRating: 'Mieux notés',
      availableOnly: 'Disponibles uniquement',
      filteredBy: 'Filtré sur l’agence :',
      filteredDates: (s, e) => `Disponibles du ${s} au ${e}`,
      emptyEyebrow: 'Service Conciergerie',
      emptyTitle: 'Notre nouvelle flotte est en cours de mise en ligne',
      emptyDesc:
        'Besoin d’un véhicule dès aujourd’hui ? Écrivez-nous directement sur WhatsApp pour connaître nos disponibilités en temps réel et obtenir un tarif rapide.',
      emptyWaCta: 'Demander sur WhatsApp',
      emptyContactCta: 'Nous contacter',
      noDateTitle: 'Choisissez une autre date',
      noDateDesc: (num) =>
        `Aucune voiture n’est disponible à cette date. Pour plus d’informations, contactez le support sur le numéro suivant : ${num}.`,
      noDateReset: 'Voir toute la flotte',
      noDateWa: 'Contacter le support WhatsApp',
      noMatchTitle: 'Aucun véhicule ne correspond à vos critères',
      noMatchDesc: 'Essayez d’élargir la ville, la catégorie ou le filtre de disponibilité.',
      resetFilters: 'Réinitialiser les filtres'
    },
    vehicleCard: {
      favorite: 'Coup de cœur',
      auto: 'Auto',
      manual: 'Manuelle',
      seats: (n) => `${n} places`,
      perDayNote: 'par jour · assurance incluse',
      reserve: 'Réserver',
      details: 'Détails',
      bookedRange: (s, e) => `Louée du ${s} au ${e}`,
      moreBooked: (n) => `+${n} autre(s) période(s)`,
      otherDatesOk: 'Autres dates disponibles'
    },
    benefits: {
      eyebrow: (name) => `L’engagement ${name}`,
      title: 'Conçue pour les voyageurs exigeants et les équipes modernes.',
      items: [
        {
          title: 'Assurance incluse',
          desc: 'Couverture responsabilité civile et option zéro franchise pour conduire l’esprit tranquille.'
        },
        {
          title: 'Véhicules révisés & propres',
          desc: 'Chaque véhicule est contrôlé, désinfecté et entretenu avec soin avant chaque départ.'
        },
        {
          title: 'Annulation flexible',
          desc: 'Modifiez ou annulez votre réservation gratuitement jusqu’à 24h avant le départ.'
        },
        {
          title: 'Assistance 24h/24',
          desc: 'Notre équipe dédiée vous accompagne sur WhatsApp et par téléphone partout au Maroc.'
        }
      ]
    },
    announcements: {
      eyebrow: 'Nouvelles annonces & offres',
      title: 'Dernières actualités & promotions',
      subtitle: 'Profitez de nos offres saisonnières, arrivages de nouveaux modèles et informations utiles.',
      pinned: 'À la une',
      activeOffer: 'Offre en cours',
      whatsapp: 'WhatsApp'
    },
    steps: {
      eyebrow: 'Simple & rapide',
      title: (n) => `Prenez la route en ${n} étape${n > 1 ? 's' : ''}`,
      items: [
        {
          step: '01',
          title: 'Choisissez votre véhicule',
          desc: 'Filtrez par agence, dates et catégorie puis sélectionnez le modèle adapté à votre trajet.'
        },
        {
          step: '02',
          title: 'Validez votre réservation',
          desc: 'Indiquez vos coordonnées et vos options en quelques clics. Confirmation rapide par WhatsApp.'
        },
        {
          step: '03',
          title: 'Récupérez les clés & roulez',
          desc: 'Présentation en agence ou livraison directe. Véhicule propre, révisé et prêt à partir.'
        }
      ]
    },
    pricing: {
      eyebrow: 'Services & Tarifs transparents',
      title: 'Options & services additionnels',
      subtitle:
        'Personnalisez votre location en toute transparence. Chaque tarif affiché est mis à jour en temps réel depuis notre agence et calculé automatiquement à la réservation.',
      emptyTitle: 'Nos tarifs de services sont disponibles sur demande',
      emptyDesc:
        'Siège bébé, conducteur supplémentaire, livraison aéroport ou Wi-Fi 4G : contactez-nous directement sur WhatsApp pour connaître nos tarifs personnalisés.',
      emptyCta: 'Demander les tarifs sur WhatsApp',
      included: 'Inclus',
      defaultDesc: 'Service optionnel disponible sur demande lors de votre réservation.',
      availableBadge: 'Disponible à la réservation',
      add: 'Ajouter',
      bannerBold: 'Tarifs clairs, sans surprise :',
      bannerRest: 'toutes les options choisies sont incluses automatiquement dans le récapitulatif TTC.',
      quoteCta: 'Devis rapide'
    },
    agencies: {
      eyebrow: 'Présence nationale',
      title: (n) => `Nos ${n} agence${n > 1 ? 's' : ''} au Maroc`,
      vehiclesSuffix: 'véh.',
      airport: 'Aéroport',
      viewVehicles: 'Voir les véhicules →',
      whatsapp: 'WhatsApp'
    },
    faq: {
      eyebrow: 'Questions fréquentes',
      title: 'Tout savoir avant le départ',
      items: [
        {
          q: 'Quels documents sont nécessaires pour louer un véhicule ?',
          a: 'Une pièce d’identité ou passeport en cours de validité, un permis de conduire valide depuis au moins 2 ans, ainsi qu’un dépôt de garantie (empreinte bancaire ou chèque de caution selon la catégorie).'
        },
        {
          q: 'L’annulation est-elle vraiment gratuite ?',
          a: 'Oui, vous pouvez modifier ou annuler votre réservation sans aucun frais jusqu’à 24 heures avant l’heure prévue de retrait.'
        },
        {
          q: 'Proposez-vous la livraison à l’aéroport ou à l’hôtel ?',
          a: 'Absolument. Nos équipes assurent l’accueil VIP aux aéroports de Casablanca (CMN), Marrakech (RAK), Rabat (RBA), Agadir (AGA) et Tanger (TNG), ainsi que la livraison directe à votre hôtel ou domicile.'
        },
        {
          q: 'Les véhicules sont-ils contrôlés avant chaque location ?',
          a: 'Oui, chaque véhicule bénéficie d’un contrôle technique rigoureux, d’un nettoyage complet et d’un entretien suivi avant sa remise, avec assistance dépannage 24h/24 et 7j/7.'
        },
        {
          q: 'Puis-je ajouter un deuxième conducteur ou prolonger ma location ?',
          a: 'Bien sûr. Vous pouvez ajouter un conducteur supplémentaire lors de la réservation ou demander une prolongation de durée à tout moment en nous contactant directement sur WhatsApp ou par téléphone.'
        }
      ]
    },
    complaint: {
      badge: 'Espace Réclamation Client',
      sideTitle: 'Une question ou un souci ? Nous sommes à votre écoute.',
      sideDesc:
        'Déposez votre réclamation directement en ligne : un numéro de suivi unique vous est immédiatement attribué et notre équipe traite chaque demande en priorité.',
      perk1: 'Réponse garantie sous 24 heures ouvrées',
      perk2: 'Suivi transparent avec référence dédiée',
      waBtn: (wa) => `Assistance WhatsApp · ${wa}`,
      formTitle: 'Déposer une réclamation',
      formHint: 'Les champs marqués d’un astérisque (*) sont obligatoires.',
      fullName: 'Nom complet *',
      fullNamePh: 'Ex. Youssef Alami',
      phone: 'Téléphone / WhatsApp *',
      phonePh: '06 XX XX XX XX',
      email: 'Email (optionnel)',
      emailPh: 'vous@email.com',
      bookingCode: 'N° de réservation (si concerné)',
      bookingCodePh: 'Ex. ATD-2026-845',
      category: 'Motif / Catégorie',
      subject: 'Objet',
      subjectPh: 'Résumé en quelques mots',
      details: 'Détails de votre réclamation *',
      detailsPh: 'Expliquez-nous la situation afin que nous puissions vous apporter une solution rapide...',
      privacy: 'Vos données restent strictement confidentielles.',
      submit: 'Envoyer la réclamation',
      submitting: 'Envoi en cours…',
      requiredError: 'Veuillez renseigner votre nom, votre téléphone et le détail de votre réclamation.',
      sendError: 'Impossible d’envoyer la réclamation.',
      successTitle: 'Réclamation enregistrée',
      successText: (name) => `Merci ${name}. Votre demande a bien été transmise à notre équipe sous la référence :`,
      followWa: 'Suivre sur WhatsApp',
      newComplaint: 'Nouvelle réclamation'
    },
    footer: {
      noteFallback: (n) =>
        `Votre partenaire de mobilité premium au Maroc. Des véhicules récents, entretenus et livrés dans nos ${n} agences avec assistance 24h/24.`,
      activeSupport: 'Service client actif 7j/7',
      navigation: 'Navigation',
      navFleet: 'Notre Flotte',
      navPricing: 'Services & Tarifs',
      navAnnouncements: 'Nouvelles Annonces',
      navAgencies: 'Nos Agences',
      navComplaint: 'Réclamation Client',
      navFaq: 'Questions Fréquentes',
      contact: 'Contact Siège',
      rights: (year, name) => `© ${year} ${name} Maroc. Tous droits réservés.`,
      legal: 'Tarifs TTC en Dirham Marocain (MAD) · Assurance responsabilité civile incluse'
    },
    whatsapp: {
      online: 'En ligne · WhatsApp',
      cityOnline: (city) => `${city} · En ligne`,
      panelEyebrow: 'WhatsApp Agences',
      panelTitle: 'Contacter une agence précise',
      agenciesBtn: 'Agences',
      agencyPrefix: (city) => `Agence ${city}`
    },
    categories: {
      Toutes: 'Toutes',
      Économique: 'Économique',
      Compacte: 'Compacte',
      Berline: 'Berline',
      SUV: 'SUV',
      '4x4': '4x4',
      Luxe: 'Luxe',
      Utilitaire: 'Utilitaire'
    },
    fuels: {
      Diesel: 'Diesel',
      Essence: 'Essence',
      Hybride: 'Hybride',
      Électrique: 'Électrique'
    },
    statuses: {
      Disponible: 'Disponible',
      Louée: 'Louée',
      Maintenance: 'Maintenance'
    },
    complaintCats: {
      Véhicule: 'Véhicule',
      Réservation: 'Réservation',
      Facturation: 'Facturation',
      'Service client': 'Service client',
      'Retard / Livraison': 'Retard / Livraison',
      Autre: 'Autre'
    }
  },

  en: {
    nav: {
      fleet: 'Our Fleet',
      pricing: 'Services & Rates',
      announcements: 'News & Offers',
      agencies: 'Agencies',
      complaint: 'Complaints',
      faq: 'FAQ',
      admin: 'Admin',
      adminSpace: 'Admin Area',
      adminDashboard: 'Admin Dashboard',
      logout: 'Sign out',
      reserve: 'Book now',
      reserveNow: 'Book now',
      language: 'Language'
    },
    hero: {
      badgeFallback: (n) => `${n} Agenc${n > 1 ? 'ies' : 'y'} in Morocco`,
      titleLine1: 'Rent excellence,',
      titleAccent: 'drive without limits.',
      subtitle:
        'From agile city cars to prestige SUVs, book a recent vehicle in seconds with comprehensive insurance, certified maintenance and 24/7 roadside assistance.',
      cta: 'Explore fleet',
      secondaryCta: (n) => `Our ${n} agenc${n > 1 ? 'ies' : 'y'}`,
      ratingLabel: '+1,200 verified reviews',
      availableLabel: 'Available',
      supportValue: '24/7',
      supportLabel: 'Roadside support',
      insuranceBadge: 'Insurance Included',
      expressNote: 'Express booking · 7 days a week'
    },
    search: {
      city: 'Pickup city',
      allAgencies: 'All agencies',
      pickup: 'Pick-up',
      dropoff: 'Return',
      category: 'Category',
      allCategories: 'All categories',
      submit: 'Search'
    },
    marquee: (wa) => [
      'Comprehensive insurance included',
      'Recent & inspected vehicles',
      '24/7 roadside assistance',
      'Flexible 24h cancellation',
      `Direct WhatsApp · ${wa}`,
      'Transparent MAD pricing',
      'Fast agency delivery'
    ],
    fleet: {
      eyebrow: 'Real-time catalog',
      title: 'Our curated fleet',
      subtitle:
        'Every vehicle is inspected before handover and synced live with our fleet management console.',
      searchPlaceholder: 'Search a model...',
      sortFeatured: (name) => `${name} Selection`,
      sortPriceAsc: 'Price: low to high',
      sortPriceDesc: 'Price: high to low',
      sortRating: 'Top rated',
      availableOnly: 'Available only',
      filteredBy: 'Filtered by agency:',
      filteredDates: (s, e) => `Available from ${s} to ${e}`,
      emptyEyebrow: 'Concierge Service',
      emptyTitle: 'Our new fleet is currently being published',
      emptyDesc:
        'Need a car today? Message us directly on WhatsApp to check real-time availability and get a fast quote.',
      emptyWaCta: 'Ask on WhatsApp',
      emptyContactCta: 'Contact us',
      noDateTitle: 'Please choose another date',
      noDateDesc: (num) =>
        `No vehicles are available for these dates. For more information, contact support at: ${num}.`,
      noDateReset: 'View all vehicles',
      noDateWa: 'Contact WhatsApp support',
      noMatchTitle: 'No vehicles match your criteria',
      noMatchDesc: 'Try broadening the city, category, or availability filter.',
      resetFilters: 'Reset filters'
    },
    vehicleCard: {
      favorite: 'Top pick',
      auto: 'Auto',
      manual: 'Manual',
      seats: (n) => `${n} seats`,
      perDayNote: 'per day · insurance included',
      reserve: 'Book',
      details: 'Details',
      bookedRange: (s, e) => `Booked from ${s} to ${e}`,
      moreBooked: (n) => `+${n} more period(s)`,
      otherDatesOk: 'Other dates available'
    },
    benefits: {
      eyebrow: (name) => `The ${name} promise`,
      title: 'Designed for discerning travelers and modern teams.',
      items: [
        {
          title: 'Insurance included',
          desc: 'Third-party coverage and optional zero-deductible protection for complete peace of mind.'
        },
        {
          title: 'Inspected & spotless cars',
          desc: 'Every vehicle is checked, sanitized and carefully serviced before every departure.'
        },
        {
          title: 'Flexible cancellation',
          desc: 'Modify or cancel your booking free of charge up to 24 hours before pick-up.'
        },
        {
          title: '24/7 assistance',
          desc: 'Our dedicated team supports you on WhatsApp and by phone anywhere in Morocco.'
        }
      ]
    },
    announcements: {
      eyebrow: 'Latest news & deals',
      title: 'Announcements & promotions',
      subtitle: 'Enjoy our seasonal offers, newly arrived models and useful updates.',
      pinned: 'Featured',
      activeOffer: 'Active offer',
      whatsapp: 'WhatsApp'
    },
    steps: {
      eyebrow: 'Simple & fast',
      title: (n) => `Hit the road in ${n} step${n > 1 ? 's' : ''}`,
      items: [
        {
          step: '01',
          title: 'Choose your vehicle',
          desc: 'Filter by agency, dates and category then pick the model suited for your trip.'
        },
        {
          step: '02',
          title: 'Confirm your booking',
          desc: 'Enter your details and extras in a few clicks. Fast confirmation via WhatsApp.'
        },
        {
          step: '03',
          title: 'Pick up the keys & drive',
          desc: 'Agency pick-up or direct delivery. Clean, inspected car ready to go.'
        }
      ]
    },
    pricing: {
      eyebrow: 'Transparent services & rates',
      title: 'Additional services & options',
      subtitle:
        'Customize your rental with full transparency. Every listed rate updates live from our agency and calculates automatically when booking.',
      emptyTitle: 'Service rates are available on request',
      emptyDesc:
        'Baby seat, extra driver, airport delivery or 4G Wi-Fi: contact us directly on WhatsApp for tailored pricing.',
      emptyCta: 'Request rates on WhatsApp',
      included: 'Included',
      defaultDesc: 'Optional service available upon request with your booking.',
      availableBadge: 'Available on booking',
      add: 'Add',
      bannerBold: 'Clear pricing, no surprises:',
      bannerRest: 'all selected options are automatically included in your total quote.',
      quoteCta: 'Quick quote'
    },
    agencies: {
      eyebrow: 'Nationwide presence',
      title: (n) => `Our ${n} agenc${n > 1 ? 'ies' : 'y'} in Morocco`,
      vehiclesSuffix: 'veh.',
      airport: 'Airport',
      viewVehicles: 'View vehicles →',
      whatsapp: 'WhatsApp'
    },
    faq: {
      eyebrow: 'Frequently asked questions',
      title: 'Everything to know before departure',
      items: [
        {
          q: 'Which documents are required to rent a car?',
          a: 'A valid ID card or passport, a driving license held for at least 2 years, and a security deposit (card pre-authorization or check depending on category).'
        },
        {
          q: 'Is cancellation really free?',
          a: 'Yes, you can modify or cancel your reservation free of charge up to 24 hours before the scheduled pick-up time.'
        },
        {
          q: 'Do you offer airport or hotel delivery?',
          a: 'Absolutely. Our teams provide VIP meet-and-greet at Casablanca (CMN), Marrakech (RAK), Rabat (RBA), Agadir (AGA) and Tangier (TNG) airports, plus hotel or home delivery.'
        },
        {
          q: 'Are vehicles inspected before each rental?',
          a: 'Yes, every car receives a thorough safety inspection, full detailing and tracked maintenance before handover, backed by 24/7 roadside support.'
        },
        {
          q: 'Can I add a second driver or extend my rental?',
          a: 'Of course. You can add an extra driver when booking or request an extension anytime via WhatsApp or phone.'
        }
      ]
    },
    complaint: {
      badge: 'Customer Support & Claims',
      sideTitle: 'A question or issue? We are here to listen.',
      sideDesc:
        'Submit your claim online: you instantly receive a unique tracking code and our team handles every request as a priority.',
      perk1: 'Guaranteed reply within 24 business hours',
      perk2: 'Transparent tracking with a dedicated reference',
      waBtn: (wa) => `WhatsApp Support · ${wa}`,
      formTitle: 'Submit a claim',
      formHint: 'Fields marked with an asterisk (*) are required.',
      fullName: 'Full name *',
      fullNamePh: 'e.g. Youssef Alami',
      phone: 'Phone / WhatsApp *',
      phonePh: '+212 6 XX XX XX XX',
      email: 'Email (optional)',
      emailPh: 'you@email.com',
      bookingCode: 'Booking ref. (if applicable)',
      bookingCodePh: 'e.g. ATD-2026-845',
      category: 'Reason / Category',
      subject: 'Subject',
      subjectPh: 'Short summary',
      details: 'Claim details *',
      detailsPh: 'Describe the situation so we can resolve it quickly...',
      privacy: 'Your information remains strictly confidential.',
      submit: 'Send claim',
      submitting: 'Sending…',
      requiredError: 'Please enter your name, phone number and claim details.',
      sendError: 'Unable to submit your claim.',
      successTitle: 'Claim received',
      successText: (name) => `Thank you ${name}. Your request has been forwarded to our team under reference:`,
      followWa: 'Track on WhatsApp',
      newComplaint: 'New claim'
    },
    footer: {
      noteFallback: (n) =>
        `Your premium mobility partner in Morocco. Recent, well-maintained vehicles delivered across our ${n} agencies with 24/7 assistance.`,
      activeSupport: 'Customer care active 7/7',
      navigation: 'Navigation',
      navFleet: 'Our Fleet',
      navPricing: 'Services & Rates',
      navAnnouncements: 'Latest Announcements',
      navAgencies: 'Our Agencies',
      navComplaint: 'Customer Claim',
      navFaq: 'FAQ',
      contact: 'Head Office',
      rights: (year, name) => `© ${year} ${name} Morocco. All rights reserved.`,
      legal: 'Prices in Moroccan Dirham (MAD) incl. taxes · Third-party liability insurance included'
    },
    whatsapp: {
      online: 'Online · WhatsApp',
      cityOnline: (city) => `${city} · Online`,
      panelEyebrow: 'WhatsApp Agencies',
      panelTitle: 'Contact a specific agency',
      agenciesBtn: 'Agencies',
      agencyPrefix: (city) => `${city} Agency`
    },
    categories: {
      Toutes: 'All',
      Économique: 'Economy',
      Compacte: 'Compact',
      Berline: 'Sedan',
      SUV: 'SUV',
      '4x4': '4x4',
      Luxe: 'Luxury',
      Utilitaire: 'Utility'
    },
    fuels: {
      Diesel: 'Diesel',
      Essence: 'Petrol',
      Hybride: 'Hybrid',
      Électrique: 'Electric'
    },
    statuses: {
      Disponible: 'Available',
      Louée: 'Rented',
      Maintenance: 'Maintenance'
    },
    complaintCats: {
      Véhicule: 'Vehicle',
      Réservation: 'Booking',
      Facturation: 'Billing',
      'Service client': 'Customer service',
      'Retard / Livraison': 'Delay / Delivery',
      Autre: 'Other'
    }
  },

  ar: {
    nav: {
      fleet: 'أسطولنا',
      pricing: 'الخدمات والأسعار',
      announcements: 'الإعلانات',
      agencies: 'الوكالات',
      complaint: 'الشكايات',
      faq: 'الأسئلة الشائعة',
      admin: 'الإدارة',
      adminSpace: 'فضاء الإدارة',
      adminDashboard: 'لوحة التحكم',
      logout: 'تسجيل الخروج',
      reserve: 'احجز الآن',
      reserveNow: 'احجز الآن',
      language: 'اللغة'
    },
    hero: {
      badgeFallback: (n) => `${n} وكالة في المغرب`,
      titleLine1: 'استأجر التميز،',
      titleAccent: 'وانطلق بلا حدود.',
      subtitle:
        'من السيارات الاقتصادية إلى الدفع الرباعي الفاخر، احجز سيارتك الحديثة في ثوانٍ مع تأمين شامل، صيانة دورية ومساعدة على الطريق 24/24.',
      cta: 'اكتشف الأسطول',
      secondaryCta: (n) => `وكالاتنا (${n})`,
      ratingLabel: '+1200 تقييم موثق',
      availableLabel: 'متوفرة',
      supportValue: '24/24',
      supportLabel: 'مساعدة على الطريق',
      insuranceBadge: 'تأمين شامل',
      expressNote: 'حجز سريع · 7/7'
    },
    search: {
      city: 'مدينة الانطلاق',
      allAgencies: 'جميع الوكالات',
      pickup: 'الاستلام',
      dropoff: 'الإرجاع',
      category: 'الفئة',
      allCategories: 'جميع الفئات',
      submit: 'بحث'
    },
    marquee: (wa) => [
      'تأمين شامل مشمول',
      'سيارات حديثة ومفحوصة',
      'مساعدة على الطريق 24/24',
      'إلغاء مرن قبل 24 ساعة',
      `واتساب مباشر · ${wa}`,
      'أسعار شفافة بالدرهم',
      'تسليم سريع بالوكالة'
    ],
    fleet: {
      eyebrow: 'كتالوج مباشر',
      title: 'أسطولنا المختار بعناية',
      subtitle:
        'كل سيارة تخضع للفحص الشامل قبل التسليم وتتزامن مباشرة مع نظام إدارة الأسطول.',
      searchPlaceholder: 'ابحث عن موديل...',
      sortFeatured: (name) => `اختيارات ${name}`,
      sortPriceAsc: 'الأقل سعراً',
      sortPriceDesc: 'الأعلى سعراً',
      sortRating: 'الأعلى تقييماً',
      availableOnly: 'المتوفرة فقط',
      filteredBy: 'تصفية حسب الوكالة:',
      filteredDates: (s, e) => `المتوفرة من ${s} إلى ${e}`,
      emptyEyebrow: 'خدمة الكونسيرج',
      emptyTitle: 'جاري إضافة أسطولنا الجديد حالياً',
      emptyDesc:
        'هل تحتاج إلى سيارة اليوم؟ راسلنا مباشرة عبر واتساب لمعرفة التوفر الفوري والحصول على سعر سريع.',
      emptyWaCta: 'اطلب عبر واتساب',
      emptyContactCta: 'تواصل معنا',
      noDateTitle: 'يرجى اختيار تاريخ آخر',
      noDateDesc: (num) =>
        `لا توجد أي سيارة متوفرة في هذا التاريخ. لمزيد من المعلومات، يرجى التواصل مع الدعم عبر الرقم التالي: ${num}.`,
      noDateReset: 'عرض جميع السيارات',
      noDateWa: 'تواصل مع الدعم عبر واتساب',
      noMatchTitle: 'لا توجد سيارات مطابقة لاختياراتك',
      noMatchDesc: 'حاول تغيير المدينة أو الفئة أو خيار التوفر.',
      resetFilters: 'إعادة ضبط الفلاتر'
    },
    vehicleCard: {
      favorite: 'موصى بها',
      auto: 'أوتوماتيك',
      manual: 'يدوي',
      seats: (n) => `${n} مقاعد`,
      perDayNote: 'لليوم · شامل التأمين',
      reserve: 'احجز',
      details: 'التفاصيل',
      bookedRange: (s, e) => `مكراة من ${s} إلى ${e}`,
      moreBooked: (n) => `+${n} فترات أخرى`,
      otherDatesOk: 'تواريخ أخرى متاحة'
    },
    benefits: {
      eyebrow: (name) => `التزام ${name}`,
      title: 'مصممة للمسافرين الباحثين عن الجودة والفرق العصرية.',
      items: [
        {
          title: 'تأمين شامل',
          desc: 'تغطية المسؤولية المدنية وخيار بدون تحمل لقيادة مطمئنة بالكامل.'
        },
        {
          title: 'سيارات مفحوصة ونظيفة',
          desc: 'يتم فحص كل سيارة وتعقيمها وصيانتها بعناية قبل كل رحلة.'
        },
        {
          title: 'إلغاء مرن',
          desc: 'عدّل أو ألغِ حجزك مجاناً حتى 24 ساعة قبل موعد الاستلام.'
        },
        {
          title: 'مساعدة 24/24',
          desc: 'فريقنا المخصص يرافقك عبر واتساب والهاتف في جميع أنحاء المغرب.'
        }
      ]
    },
    announcements: {
      eyebrow: 'أحدث الإعلانات والعروض',
      title: 'آخر الأخبار والتخفيضات',
      subtitle: 'استفد من عروضنا الموسمية، الموديلات الجديدة وآخر المستجدات.',
      pinned: 'مميز',
      activeOffer: 'عرض ساري',
      whatsapp: 'واتساب'
    },
    steps: {
      eyebrow: 'بسيط وسريع',
      title: (n) => `انطلق في ${n} خطوات`,
      items: [
        {
          step: '01',
          title: 'اختر سيارتك',
          desc: 'صفّ حسب الوكالة والتاريخ والفئة ثم اختر الموديل المناسب لرحلتك.'
        },
        {
          step: '02',
          title: 'أكّد حجزك',
          desc: 'أدخل بياناتك والخدمات الإضافية في نقرات قليلة مع تأكيد سريع عبر واتساب.'
        },
        {
          step: '03',
          title: 'استلم المفاتيح وانطلق',
          desc: 'الاستلام من الوكالة أو توصيل مباشر. سيارة نظيفة ومفحوصة وجاهزة للانطلاق.'
        }
      ]
    },
    pricing: {
      eyebrow: 'خدمات وأسعار شفافة',
      title: 'الخدمات والخيارات الإضافية',
      subtitle:
        'خصّص حجزك بكل شفافية. كل سعر ظاهر يتم تحديثه مباشرة من الوكالة ويُحتسب تلقائياً عند الحجز.',
      emptyTitle: 'أسعار خدماتنا الإضافية متاحة عند الطلب',
      emptyDesc:
        'مقعد أطفال، سائق إضافي، توصيل للمطار أو واي فاي 4G: تواصل معنا مباشرة عبر واتساب لمعرفة الأسعار المناسبة.',
      emptyCta: 'اطلب الأسعار عبر واتساب',
      included: 'مجاني',
      defaultDesc: 'خدمة اختيارية متاحة عند الطلب خلال عملية الحجز.',
      availableBadge: 'متاح عند الحجز',
      add: 'إضافة',
      bannerBold: 'أسعار واضحة بلا مفاجآت:',
      bannerRest: 'تُضاف جميع الخيارات المختارة تلقائياً إلى المبلغ الإجمالي.',
      quoteCta: 'عرض سعر سريع'
    },
    agencies: {
      eyebrow: 'تغطية وطنية',
      title: (n) => `وكالاتنا (${n}) في المغرب`,
      vehiclesSuffix: 'سيارة',
      airport: 'مطار',
      viewVehicles: 'عرض السيارات ←',
      whatsapp: 'واتساب'
    },
    faq: {
      eyebrow: 'الأسئلة الشائعة',
      title: 'كل ما تحتاج معرفته قبل السفر',
      items: [
        {
          q: 'ما هي الوثائق المطلوبة لكراء سيارة؟',
          a: 'بطاقة هوية أو جواز سفر ساري المفعول، رخصة سياقة صالحة منذ سنتين على الأقل، ومبلغ ضمان حسب فئة السيارة.'
        },
        {
          q: 'هل الإلغاء مجاني فعلاً؟',
          a: 'نعم، يمكنك تعديل أو إلغاء حجزك بدون أي رسوم حتى 24 ساعة قبل الموعد المحدد للاستلام.'
        },
        {
          q: 'هل توفرون التوصيل إلى المطار أو الفندق؟',
          a: 'بالتأكيد. توفر فرقنا استقبالاً خاصاً في مطارات الدار البيضاء، مراكش، الرباط، أكادير وطنجة، بالإضافة إلى التوصيل المباشر إلى الفندق أو المنزل.'
        },
        {
          q: 'هل يتم فحص السيارات قبل كل كراء؟',
          a: 'نعم، تخضع كل سيارة لفحص تقني دقيق وتنظيف كامل وصيانة متواصلة قبل التسليم مع خدمة مساعدة على الطريق 24/24.'
        },
        {
          q: 'هل يمكن إضافة سائق ثانٍ أو تمديد مدة الكراء؟',
          a: 'بالطبع. يمكنك إضافة سائق إضافي عند الحجز أو طلب تمديد المدة في أي وقت بالتواصل معنا عبر واتساب أو الهاتف.'
        }
      ]
    },
    complaint: {
      badge: 'فضاء شكايات الزبناء',
      sideTitle: 'هل لديك سؤال أو مشكل؟ نحن في الاستماع.',
      sideDesc:
        'أرسل شكايتك مباشرة عبر الموقع: تحصل فوراً على رقم تتبع خاص ويعالج فريقنا كل طلب بأولوية قصوى.',
      perk1: 'رد مضمون خلال 24 ساعة عمل',
      perk2: 'تتبع شفاف مع مرجع مخصص',
      waBtn: (wa) => `دعم واتساب · ${wa}`,
      formTitle: 'تقديم شكاية',
      formHint: 'الحقول المحددة بعلامة (*) إجبارية.',
      fullName: 'الاسم الكامل *',
      fullNamePh: 'مثال: يوسف العلمي',
      phone: 'الهاتف / واتساب *',
      phonePh: '06 XX XX XX XX',
      email: 'البريد الإلكتروني (اختياري)',
      emailPh: 'you@email.com',
      bookingCode: 'رقم الحجز (إن وُجد)',
      bookingCodePh: 'مثال: ATD-2026-845',
      category: 'السبب / الفئة',
      subject: 'الموضوع',
      subjectPh: 'ملخص في بضع كلمات',
      details: 'تفاصيل الشكاية *',
      detailsPh: 'اشرح لنا الوضع حتى نتمكن من تقديم حل سريع...',
      privacy: 'تبقى جميع بياناتك سرية بالكامل.',
      submit: 'إرسال الشكاية',
      submitting: 'جاري الإرسال…',
      requiredError: 'المرجو إدخال الاسم ورقم الهاتف وتفاصيل الشكاية.',
      sendError: 'تعذّر إرسال الشكاية.',
      successTitle: 'تم تسجيل الشكاية بنجاح',
      successText: (name) => `شكراً ${name}. تم إرسال طلبك إلى فريقنا تحت المرجع:`,
      followWa: 'المتابعة عبر واتساب',
      newComplaint: 'شكاية جديدة'
    },
    footer: {
      noteFallback: (n) =>
        `شريكك الموثوق لكراء السيارات في المغرب. سيارات حديثة ومفحوصة متوفرة عبر وكالاتنا (${n}) مع دعم متواصل 24/24.`,
      activeSupport: 'خدمة الزبناء متوفرة 7/7',
      navigation: 'روابط سريعة',
      navFleet: 'أسطولنا',
      navPricing: 'الخدمات والأسعار',
      navAnnouncements: 'الإعلانات الجديدة',
      navAgencies: 'وكالاتنا',
      navComplaint: 'شكايات الزبناء',
      navFaq: 'الأسئلة الشائعة',
      contact: 'معلومات التواصل',
      rights: (year, name) => `© ${year} ${name} المغرب. جميع الحقوق محفوظة.`,
      legal: 'الأسعار بالدرهم المغربي (MAD) · تأمين المسؤولية المدنية مشمول'
    },
    whatsapp: {
      online: 'متصل · واتساب',
      cityOnline: (city) => `${city} · متصل`,
      panelEyebrow: 'وكالات واتساب',
      panelTitle: 'التواصل مع وكالة محددة',
      agenciesBtn: 'الوكالات',
      agencyPrefix: (city) => `وكالة ${city}`
    },
    categories: {
      Toutes: 'الكل',
      Économique: 'اقتصادية',
      Compacte: 'مدمجة',
      Berline: 'سيدان',
      SUV: 'SUV',
      '4x4': 'دفع رباعي',
      Luxe: 'فاخرة',
      Utilitaire: 'نفعية'
    },
    fuels: {
      Diesel: 'ديزل',
      Essence: 'بنزين',
      Hybride: 'هجين',
      Électrique: 'كهربائي'
    },
    statuses: {
      Disponible: 'متوفرة',
      Louée: 'مكراة',
      Maintenance: 'صيانة'
    },
    complaintCats: {
      Véhicule: 'السيارة',
      Réservation: 'الحجز',
      Facturation: 'الفوترة',
      'Service client': 'خدمة الزبناء',
      'Retard / Livraison': 'تأخر / تسليم',
      Autre: 'أخرى'
    }
  }
};

const LanguageContext = createContext({
  lang: 'fr',
  setLang: () => {},
  t: TRANSLATIONS.fr,
  isRTL: false
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch {
      // ignore storage restrictions
    }
    return 'fr';
  });

  const setLang = (next) => {
    if (!TRANSLATIONS[next]) return;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    // Keep document lang updated strictly while homepage is mounted; restore fr on unmount (e.g. /admin)
    const prevLang = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prevLang || 'fr';
      document.documentElement.dir = 'ltr';
    };
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: TRANSLATIONS[lang] || TRANSLATIONS.fr,
      isRTL: lang === 'ar'
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
