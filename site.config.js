// ============================================================================
//  IRON IPTV FRANCE : configuration centrale du site
//  Modifiez ce fichier puis lancez `npm run build` pour régénérer le site.
//  Les champs vides ("") ne sont JAMAIS remplacés par des valeurs inventées :
//  le site affiche alors une formulation neutre et la compilation vous signale
//  ce qui reste à compléter.
// ============================================================================

export const site = {
  name: "IRON IPTV FRANCE",
  domain: "https://ironiptvfrance.com",
  locale: "fr_FR",
  description:
    "IRON IPTV FRANCE : abonnements de 3 à 18 mois, compatibles Smart TV, box Android, smartphone, tablette et ordinateur. Activation guidée et support en français.",

  // Logo officiel IRON TV PRO (fichier d’origine, jamais redessiné).
  // Chemin relatif à assets/. Les dimensions sont lues automatiquement dans le
  // fichier pour conserver ses proportions ; le favicon est généré à partir de lui.
  // Si le fichier est absent, la compilation le signale et affiche le visuel provisoire.
  logo: {
    file: "img/iron-logo.png",
    fallback: "logo-placeholder.svg",
    alt: "IRON TV PRO",
  },

  // ---------------------------------------------------------------- Contact --
  // WhatsApp est l’unique moyen de contact direct du site (pas d’e-mail, pas de formulaire).
  contact: {
    whatsappNumber: "447577310143", // format international sans espaces ni « + »
    whatsappDisplay: "+44 7577 310143", // forme affichée du même numéro
    whatsappDefaultMessage: "Bonjour IRON IPTV FRANCE, j’aimerais avoir des informations.",
    // Message envoyé par chaque bouton « Commander » : {mois} et {prix} sont
    // remplacés par la durée et le prix de la formule (tableau `plans` ci-dessous).
    whatsappOrderMessage:
      "Bonjour, je souhaite souscrire à un abonnement de {mois} mois au prix de {prix} €. Merci de m'indiquer les modalités de paiement et d'activation.",
  },

  // ------------------------------------------- Informations commerciales -----
  // À fournir par l’entreprise. Laissés vides, ils ne sont pas affichés.
  business: {
    legalName: "", // raison sociale
    legalForm: "", // ex. "SAS", "Auto-entrepreneur"
    registration: "", // SIREN / SIRET / RCS
    address: "",
    publicationDirector: "",
    host: "", // nom et adresse de l’hébergeur du site
    paymentMethods: [], // ex. ["Carte bancaire", "PayPal"]
    activationDelay: "", // ex. "dans l’heure suivant la confirmation du paiement"
    supportHours: "", // ex. "7j/7 de 9h à 22h"
    refundTerms: "", // texte de la politique de remboursement validée
    freeTrial: "", // ex. "Essai de 24 h sur demande", vide = pas mentionné
  },
};

// ---------------------------------------------------------------- Tarifs ----
// Modifiez uniquement ce tableau pour mettre à jour les prix des cartes
// (page d’accueil, page Abonnements, données structurées et messages WhatsApp).
export const currency = "EUR";

export const plans = [
  {
    id: "3-mois",
    label: "3 MOIS",
    months: 3,
    price: 15,
    tagline: "Pour découvrir le service",
  },
  {
    id: "6-mois",
    label: "6 MOIS",
    months: 6,
    price: 30,
    tagline: "Une saison complète",
  },
  {
    id: "12-mois",
    label: "12 MOIS",
    months: 12,
    price: 45,
    tagline: "Le meilleur rapport qualité-prix",
    recommended: true,
  },
  {
    id: "18-mois",
    label: "18 MOIS",
    months: 18,
    price: 70,
    tagline: "La tranquillité sur la durée",
  },
];

// Avantages communs affichés sur chaque carte tarifaire.
// N’indiquez que ce que le service fournit réellement.
export const planFeatures = [
  "Compatible Smart TV, box Android, mobile et PC",
  "Qualité adaptée à votre connexion",
  "Guide d’installation pas à pas",
  "Assistance en français",
];
