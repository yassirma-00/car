export const DEFAULT_SETTINGS = {
  siteName: 'AtlasDrive',
  tagline: 'Location de Véhicules Premium',
  logoUrl: '',
  phone: '+212 5 23 48 90 12',
  whatsapp: '06 77 11 52 11',
  email: 'contact@atlasdrive.ma',
  address: '148 Boulevard Mohammed V, Beni Mellal, Maroc',
  hours: '7j/7 · 08:00 - 20:00',
  announcement: '',
  footerNote: 'Votre partenaire de mobilité premium au Maroc. Des véhicules récents, entretenus et livrés dans nos agences avec assistance 24h/24.',
  showAgencies: true,
  showAnnouncements: true,
  showComplaints: true,
  showTestimonials: false,
  showFaq: true,
  hero: {
    badge: 'Nouvelle plateforme de location',
    titleLine1: 'Louez l’excellence,',
    titleAccent: 'roulez sans limites.',
    subtitle: 'De la citadine agile au SUV de prestige, réservez en quelques secondes un véhicule récent avec assurance tous risques, entretien suivi et assistance 24h/24.',
    ctaText: 'Explorer la flotte',
    secondaryCtaText: 'Nos 6 agences',
    ratingValue: '4.9',
    ratingLabel: '+1 200 avis vérifiés',
    supportValue: '24h/24',
    supportLabel: 'Assistance routière',
    image: '/images/hero-atlas.jpg'
  },
  adminBanner: {
    kicker: 'Espace Administrateur Sécurisé',
    title: 'Une seule page pour tout piloter',
    description: 'Consultez le taux de réservation, vos statistiques, gérez la flotte, traitez les dossiers clients et modifiez chaque section du site depuis un tableau de bord unique.',
    buttonText: 'Ouvrir le tableau de bord Admin'
  },
  benefits: [
    {
      id: 'ben-1',
      title: 'Assurance incluse',
      desc: 'Couverture responsabilité civile et option zéro franchise pour conduire l’esprit tranquille.'
    },
    {
      id: 'ben-2',
      title: 'Véhicules révisés & propres',
      desc: 'Chaque véhicule est contrôlé, désinfecté et entretenu avec soin avant chaque départ.'
    },
    {
      id: 'ben-3',
      title: 'Annulation flexible',
      desc: 'Modifiez ou annulez votre réservation gratuitement jusqu’à 24h avant le départ.'
    },
    {
      id: 'ben-4',
      title: 'Assistance 24h/24',
      desc: 'Un véhicule de remplacement et une équipe dédiée partout au Maroc, jour et nuit.'
    }
  ],
  steps: [
    {
      id: 'step-1',
      step: '01',
      title: 'Choisissez votre modèle',
      desc: 'Filtrez par ville, budget ou catégorie et consultez les équipements et disponibilités en direct.'
    },
    {
      id: 'step-2',
      step: '02',
      title: 'Réservez en ligne',
      desc: 'Sélectionnez vos dates et options de confort. Le tarif TTC s’affiche instantanément sans frais cachés.'
    },
    {
      id: 'step-3',
      step: '03',
      title: 'Récupérez les clés',
      desc: 'Retrait express en agence ou livraison à votre hôtel / aéroport avec état des lieux digital.'
    }
  ],
  testimonials: [
    {
      id: 'test-1',
      name: 'Amine Rahmani',
      city: 'Casablanca',
      car: 'BMW Série 5 M Sport',
      rating: 5,
      text: 'Service irréprochable du début à la fin. Voiture livrée impeccable à l’aéroport Mohammed V, contrat clair en 3 minutes et retour ultra-rapide.'
    },
    {
      id: 'test-2',
      name: 'Claire Moreau',
      city: 'Beni Mellal · Bin El Ouidane',
      car: 'Toyota Land Cruiser 300',
      rating: 5,
      text: 'Nous avons traversé le Haut Atlas et les gorges du Dadès avec un 4x4 préparé à la perfection. L’équipe de Beni Mellal a été d’une gentillesse remarquable.'
    },
    {
      id: 'test-3',
      name: 'Rachid Benkirane',
      city: 'Marrakech',
      car: 'Porsche Macan GTS',
      rating: 5,
      text: 'Une vraie différence de standing par rapport aux agences classiques. Véhicule récent, tarifs transparents en MAD et disponibilité immédiate.'
    }
  ],
  faq: [
    {
      id: 'faq-1',
      q: 'Quels documents sont nécessaires pour louer un véhicule ?',
      a: 'Une pièce d’identité ou passeport en cours de validité, un permis de conduire valide depuis au moins 2 ans, ainsi qu’un dépôt de garantie (empreinte bancaire ou chèque de caution selon la catégorie).'
    },
    {
      id: 'faq-2',
      q: 'L’annulation est-elle vraiment gratuite ?',
      a: 'Oui, vous pouvez modifier ou annuler votre réservation sans aucun frais jusqu’à 24 heures avant l’heure prévue de retrait.'
    },
    {
      id: 'faq-3',
      q: 'Proposez-vous la livraison à l’aéroport ou à l’hôtel ?',
      a: 'Absolument. Nos équipes assurent l’accueil VIP aux aéroports de Casablanca (CMN), Marrakech (RAK), Rabat (RBA), Agadir (AGA) et Tanger (TNG), ainsi que la livraison directe à votre hôtel ou domicile.'
    },
    {
      id: 'faq-4',
      q: 'Les véhicules sont-ils contrôlés avant chaque location ?',
      a: 'Oui, chaque véhicule bénéficie d’un contrôle technique rigoureux, d’un nettoyage complet et d’un entretien suivi avant sa remise, avec assistance dépannage 24h/24 et 7j/7.'
    },
    {
      id: 'faq-5',
      q: 'Puis-je ajouter un deuxième conducteur ou prolonger ma location ?',
      a: 'Bien sûr. Vous pouvez ajouter un conducteur supplémentaire lors de la réservation ou demander une prolongation de durée à tout moment en nous contactant directement sur WhatsApp ou par téléphone.'
    }
  ]
};

export function mergeSettings(base, incoming = {}) {
  const safeBase = {
    ...DEFAULT_SETTINGS,
    ...(base || {}),
    hero: { ...DEFAULT_SETTINGS.hero, ...(base?.hero || {}) },
    adminBanner: { ...DEFAULT_SETTINGS.adminBanner, ...(base?.adminBanner || {}) },
    benefits: Array.isArray(base?.benefits) ? base.benefits : DEFAULT_SETTINGS.benefits,
    steps: Array.isArray(base?.steps) ? base.steps : DEFAULT_SETTINGS.steps,
    testimonials: Array.isArray(base?.testimonials) ? base.testimonials : DEFAULT_SETTINGS.testimonials,
    faq: Array.isArray(base?.faq) ? base.faq : DEFAULT_SETTINGS.faq
  };

  return {
    ...safeBase,
    ...(incoming.siteName !== undefined ? { siteName: String(incoming.siteName).trim() } : {}),
    ...(incoming.tagline !== undefined ? { tagline: String(incoming.tagline).trim() } : {}),
    ...(incoming.logoUrl !== undefined ? { logoUrl: String(incoming.logoUrl).trim() } : {}),
    ...(incoming.phone !== undefined ? { phone: String(incoming.phone).trim() } : {}),
    ...(incoming.email !== undefined ? { email: String(incoming.email).trim() } : {}),
    ...(incoming.address !== undefined ? { address: String(incoming.address).trim() } : {}),
    ...(incoming.hours !== undefined ? { hours: String(incoming.hours).trim() } : {}),
    ...(incoming.announcement !== undefined ? { announcement: String(incoming.announcement).trim() } : {}),
    ...(incoming.footerNote !== undefined ? { footerNote: String(incoming.footerNote).trim() } : {}),
    ...(incoming.showAgencies !== undefined ? { showAgencies: Boolean(incoming.showAgencies) } : {}),
    ...(incoming.showAnnouncements !== undefined ? { showAnnouncements: Boolean(incoming.showAnnouncements) } : {}),
    ...(incoming.showComplaints !== undefined ? { showComplaints: Boolean(incoming.showComplaints) } : {}),
    ...(incoming.showTestimonials !== undefined ? { showTestimonials: Boolean(incoming.showTestimonials) } : {}),
    ...(incoming.showFaq !== undefined ? { showFaq: Boolean(incoming.showFaq) } : {}),
    ...(incoming.whatsapp !== undefined ? { whatsapp: String(incoming.whatsapp).trim() } : {}),
    hero: incoming.hero ? { ...safeBase.hero, ...incoming.hero } : safeBase.hero,
    adminBanner: incoming.adminBanner
      ? { ...safeBase.adminBanner, ...incoming.adminBanner }
      : safeBase.adminBanner,
    benefits: Array.isArray(incoming.benefits) ? incoming.benefits : safeBase.benefits,
    steps: Array.isArray(incoming.steps) ? incoming.steps : safeBase.steps,
    testimonials: Array.isArray(incoming.testimonials) ? incoming.testimonials : safeBase.testimonials,
    faq: Array.isArray(incoming.faq) ? incoming.faq : safeBase.faq
  };
}

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'Offre Spéciale Hiver — -15% sur toute location de 5 jours et plus',
    category: 'Promotion',
    content: 'Profitez de tarifs réduits sur nos SUV et berlines pour vos escapades vers l’Atlas, Marrakech ou la côte atlantique. Contactez-nous sur WhatsApp pour réserver.',
    date: '2026-12-15',
    image: '/images/car-sport-suv.jpg',
    ctaText: 'Explorer la flotte',
    ctaLink: '#flotte',
    pinned: true,
    active: true,
    createdAt: '2026-12-15T09:00:00.000Z'
  },
  {
    id: 'ann-2',
    title: 'Arrivée des nouveaux modèles 2025 dans notre parc',
    category: 'Nouveauté',
    content: 'Découvrez nos véhicules fraîchement livrés : kilométrage certifié, climatisation automatique, Apple CarPlay et assurance tous risques incluse.',
    date: '2026-12-10',
    image: '/images/car-4x4-white.jpg',
    ctaText: 'Découvrir les véhicules',
    ctaLink: '#flotte',
    pinned: false,
    active: true,
    createdAt: '2026-12-10T11:30:00.000Z'
  },
  {
    id: 'ann-3',
    title: 'Service client WhatsApp direct disponible 7j/7',
    category: 'Info',
    content: 'Une question, une livraison rapide à l’aéroport ou une modification de dernière minute ? Écrivez-nous directement au 06 77 11 52 11.',
    date: '2026-12-05',
    image: '/images/car-sedan-black.jpg',
    ctaText: 'Nous écrire',
    ctaLink: '#reclamation',
    pinned: false,
    active: true,
    createdAt: '2026-12-05T14:00:00.000Z'
  }
];
