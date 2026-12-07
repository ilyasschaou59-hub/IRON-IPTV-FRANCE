import { site } from "../site.config.js";

const b = site.business;
const list = (items) => items.join(", ").replace(/, ([^,]*)$/, " et $1");

// Les réponses liées aux modalités commerciales s’appuient sur site.config.js :
// tant qu’une information n’est pas renseignée, la réponse renvoie vers le contact
// au lieu d’inventer une règle.
export const faqs = [
  {
    question: "Quels appareils sont compatibles ?",
    answer:
      "Le service s’utilise sur la plupart des écrans récents : Smart TV (Samsung, LG, Android TV), box et clés Android, smartphones et tablettes Android ou iOS, ainsi que les ordinateurs Windows et macOS. La compatibilité exacte dépend du modèle et de son système : indiquez-nous votre appareil et nous vous confirmerons la marche à suivre avant l’achat.",
  },
  {
    question: "Comment se passe l’installation ?",
    answer:
      "Après votre commande, vous recevez un guide adapté à votre appareil. L’installation consiste généralement à télécharger un lecteur multimédia depuis la boutique officielle de votre appareil, puis à saisir les informations de connexion fournies. En cas de difficulté, contactez-nous en précisant votre appareil.",
  },
  {
    question: "Quand mon abonnement est-il activé ?",
    answer: b.activationDelay
      ? `Votre abonnement est activé ${b.activationDelay}. Vous recevez alors vos informations de connexion et le guide d’installation.`
      : "L’activation intervient après la confirmation de votre commande. Contactez-nous pour connaître le délai précis : vous recevrez ensuite vos informations de connexion et le guide d’installation.",
  },
  {
    question: "Quels moyens de paiement acceptez-vous ?",
    answer: b.paymentMethods.length
      ? `Nous acceptons : ${list(b.paymentMethods)}. Le prix affiché correspond au montant total de la formule choisie.`
      : "Les moyens de paiement disponibles vous sont communiqués lors de votre prise de contact, avant toute transaction. Ne transmettez jamais de code confidentiel ou de mot de passe bancaire.",
  },
  {
    question: "Comment contacter le support technique ?",
    answer: `${site.contact.whatsappNumber ? `Écrivez-nous directement sur WhatsApp au ${site.contact.whatsappDisplay || `+${site.contact.whatsappNumber}`}, accessible depuis la page Contact et le bouton WhatsApp présent sur chaque page` : "Rendez-vous sur la page Contact"}. Précisez votre appareil, votre formule et une description du problème pour une réponse plus rapide.${b.supportHours ? ` Le support est disponible ${b.supportHours}.` : ""}`,
  },
  {
    question: "Quelle connexion Internet faut-il ?",
    answer:
      "La qualité de lecture dépend surtout de la stabilité de votre connexion, de votre appareil et de la définition choisie. Une connexion fibre, ADSL ou 4G/5G stable convient dans la plupart des cas ; pour la haute définition, privilégiez un câble Ethernet ou un Wi-Fi proche de la box. Nos guides du blog détaillent les bons réglages.",
  },
  {
    question: "Quelles sont les conditions de remboursement ?",
    answer: b.refundTerms
      ? `${b.refundTerms} Consultez notre politique de remboursement pour le détail.`
      : "Les conditions de remboursement sont décrites dans notre politique de remboursement. Pour toute demande, contactez-nous en indiquant votre formule et la date de votre commande.",
  },
];

export const articles = [
  {
    slug: "comprendre-diffusion-streaming-en-direct",
    title: "Comprendre la diffusion en streaming en direct",
    description:
      "Découvrez les grandes étapes d’une diffusion en direct, du flux vidéo à l’écran, et les facteurs qui influencent la qualité de lecture.",
    category: "Technologie",
    readTime: "5 min",
    sections: [
      {
        heading: "De la source à l’écran",
        paragraphs: [
          "Une diffusion en direct transforme un signal audiovisuel en données qui peuvent être transmises sur un réseau puis reconstituées par un lecteur. L’encodage, la segmentation du flux et la mise en mémoire tampon permettent à l’image et au son de parvenir jusqu’à l’appareil.",
          "Chaque étape compte : la source, le réseau de distribution, la connexion du foyer, le logiciel de lecture et les capacités de l’écran. Un ralentissement à l’un de ces niveaux peut provoquer une attente ou une baisse de qualité.",
        ],
      },
      {
        heading: "Pourquoi la lecture peut varier",
        paragraphs: [
          "Le débit mesuré à un instant donné ne décrit pas toujours la stabilité de la connexion. Le Wi-Fi encombré, une couverture faible, d’autres usages simultanés ou un appareil ancien peuvent également affecter la lecture.",
          "Pour diagnostiquer un problème, comparez le comportement sur un autre appareil, rapprochez-vous du routeur et vérifiez les mises à jour du système et du lecteur. N’installez que des applications provenant de sources officielles.",
        ],
      },
      {
        heading: "Droits et choix d’un service",
        paragraphs: [
          "La technologie de diffusion ne détermine pas à elle seule si un contenu peut être proposé légalement. Avant de souscrire, vérifiez l’identité du fournisseur, les contenus annoncés, les droits de diffusion applicables dans votre pays et les conditions contractuelles.",
        ],
      },
    ],
  },
  {
    slug: "choisir-appareil-streaming-salon",
    title: "Choisir un appareil de streaming pour le salon",
    description:
      "Téléviseur connecté, boîtier multimédia ou console : les critères pratiques pour choisir un appareil adapté à son installation.",
    category: "Appareils",
    readTime: "4 min",
    sections: [
      {
        heading: "Commencer par les usages",
        paragraphs: [
          "Avant de comparer les appareils, faites le point sur les services que vous utilisez, la connectique de votre téléviseur et les applications disponibles pour son système. Une liste d’applications officielle aide à vérifier la compatibilité réelle.",
          "Pensez aussi à l’emplacement, à la télécommande, au contrôle vocal éventuel et à la facilité des mises à jour. Les fonctions annoncées peuvent varier selon le modèle et la région.",
        ],
      },
      {
        heading: "Téléviseur connecté ou boîtier dédié ?",
        paragraphs: [
          "Un téléviseur connecté évite d’ajouter un appareil, mais son système et ses applications dépendent du fabricant. Un boîtier externe peut offrir une autre sélection d’applications ou prolonger l’usage d’un écran plus ancien.",
          "Vérifiez les formats vidéo pris en charge, les ports disponibles et la politique de mises à jour avant l’achat. La présence d’une application sur une plateforme ne garantit pas sa disponibilité sur chaque modèle.",
        ],
      },
      {
        heading: "Privilégier la sécurité",
        paragraphs: [
          "Téléchargez les applications depuis la boutique officielle de l’appareil, gardez son système à jour et évitez les fichiers d’installation dont l’origine n’est pas vérifiable. Lisez les autorisations demandées et les conditions du service.",
        ],
      },
    ],
  },
  {
    slug: "lecteur-multimedia-roles-et-criteres",
    title: "Lecteur multimédia : rôles et critères de choix",
    description:
      "À quoi sert un lecteur multimédia et quels points vérifier avant de choisir une application pour lire ses contenus.",
    category: "Lecteurs",
    readTime: "5 min",
    sections: [
      {
        heading: "Le rôle du lecteur",
        paragraphs: [
          "Un lecteur multimédia interprète les formats audio et vidéo proposés par une source et les affiche sur l’appareil. Selon l’application, il peut organiser une bibliothèque personnelle, gérer des sous-titres ou se connecter à des services compatibles.",
          "Le lecteur ne fournit pas nécessairement les contenus. Il est important de distinguer l’application de lecture, la source des médias et les droits associés à chaque œuvre.",
        ],
      },
      {
        heading: "Les critères utiles",
        paragraphs: [
          "Vérifiez les systèmes pris en charge, les formats compatibles, la fréquence des mises à jour, les avis de la boutique officielle et la politique de confidentialité. Une interface simple et un éditeur clairement identifié sont également de bons repères.",
          "Évitez les applications qui promettent un accès illimité à des catalogues sans expliquer leur provenance ou leurs autorisations. Une application de lecture ne rend pas licite une source non autorisée.",
        ],
      },
      {
        heading: "Installer avec précaution",
        paragraphs: [
          "Utilisez les canaux officiels et les recommandations du fabricant. Examinez les permissions demandées, refusez les offres d’installation groupée non sollicitées et supprimez les applications que vous n’utilisez plus.",
        ],
      },
    ],
  },
  {
    slug: "ameliorer-stabilite-streaming-wifi",
    title: "Améliorer la stabilité du streaming en Wi-Fi",
    description:
      "Des vérifications simples pour réduire les interruptions de lecture et mieux comprendre la qualité du réseau domestique.",
    category: "Réseau",
    readTime: "4 min",
    sections: [
      {
        heading: "Observer le réseau",
        paragraphs: [
          "La qualité ressentie dépend de la stabilité autant que du débit. Un signal Wi-Fi faible, des murs épais, des interférences et des téléchargements simultanés peuvent dégrader le flux même si un test ponctuel semble satisfaisant.",
          "Essayez la lecture près du routeur et comparez, si possible, avec une connexion filaire. Cette comparaison aide à isoler un problème Wi-Fi d’un problème lié à l’appareil ou au service.",
        ],
      },
      {
        heading: "Réduire les causes courantes",
        paragraphs: [
          "Placez le routeur dans un espace dégagé et central, redémarrez-le selon les instructions de son fabricant et vérifiez qu’il utilise un micrologiciel à jour. Limitez les transferts importants pendant la lecture si le réseau est partagé.",
          "Un répéteur ou un système maillé peut améliorer la couverture dans certaines installations, mais son emplacement et sa configuration sont déterminants. Suivez les conseils du fabricant plutôt que de multiplier les équipements sans diagnostic.",
        ],
      },
      {
        heading: "Garder des attentes réalistes",
        paragraphs: [
          "Aucun réglage ne peut compenser une panne externe, une source indisponible ou une connexion dont la capacité est insuffisante. Notez l’heure, l’appareil et le type de problème pour faciliter une demande d’assistance.",
        ],
      },
    ],
  },
  {
    slug: "streaming-adaptatif-explication",
    title: "Le streaming adaptatif expliqué simplement",
    description:
      "Comment certaines plateformes ajustent la qualité vidéo aux conditions du réseau et pourquoi des variations peuvent apparaître.",
    category: "Technologie",
    readTime: "4 min",
    sections: [
      {
        heading: "Plusieurs qualités pour un même contenu",
        paragraphs: [
          "Le streaming adaptatif propose différentes versions d’un même programme, encodées à des débits et résolutions distincts. Le lecteur peut choisir une version en fonction de la bande passante observée et de la capacité de mise en mémoire tampon.",
          "Cette adaptation cherche à limiter les interruptions. Elle peut entraîner une image moins détaillée lorsque le réseau devient instable, puis revenir à une qualité supérieure si les conditions s’améliorent.",
        ],
      },
      {
        heading: "Pourquoi l’ajustement n’est pas instantané",
        paragraphs: [
          "Le lecteur estime les conditions à partir des segments reçus et de la réserve de lecture. Une baisse du débit n’est donc pas toujours visible immédiatement ; inversement, le retour à la meilleure qualité peut demander un peu de temps.",
          "Les choix de qualité disponibles dépendent du fournisseur, de l’encodage, de l’écran et du logiciel. Un appareil peut ne pas prendre en charge certains formats, même si sa connexion est rapide.",
        ],
      },
      {
        heading: "Ce que l’utilisateur peut vérifier",
        paragraphs: [
          "Confirmez que le lecteur et le système sont à jour, testez la connexion à différents moments et consultez les réglages de qualité proposés par le service officiel. N’utilisez pas de source dont les droits de diffusion ne sont pas établis.",
        ],
      },
    ],
  },
  {
    slug: "sous-titres-et-accessibilite-video",
    title: "Sous-titres et accessibilité vidéo : les bons réflexes",
    description:
      "Repères pour choisir les sous-titres, améliorer le confort de visionnage et vérifier les fonctions d’accessibilité d’un lecteur.",
    category: "Accessibilité",
    readTime: "4 min",
    sections: [
      {
        heading: "Des options qui dépendent du contenu",
        paragraphs: [
          "Les pistes de sous-titres disponibles sont fournies par le service ou intégrées au média. Leur présence, leur langue et leur synchronisation peuvent varier selon le programme et la plateforme.",
          "Certains lecteurs permettent de modifier la taille, le contraste ou l’arrière-plan des sous-titres. Ces réglages sont particulièrement utiles dans un environnement lumineux ou pour adapter l’affichage aux préférences de chacun.",
        ],
      },
      {
        heading: "Vérifier les fonctions d’accessibilité",
        paragraphs: [
          "Avant de choisir une application, consultez sa fiche officielle et recherchez les options de sous-titrage, de contraste, de navigation au clavier ou de compatibilité avec les technologies d’assistance.",
          "Les fonctions peuvent différer entre systèmes et versions. Une mise à jour peut aussi modifier l’emplacement d’un réglage ; les pages d’aide de l’éditeur restent la meilleure source d’instructions spécifiques.",
        ],
      },
      {
        heading: "Un confort qui se règle",
        paragraphs: [
          "Testez une taille lisible sans masquer l’image, choisissez une couleur contrastée et vérifiez la synchronisation avec le son. Si la piste est décalée, essayez une autre piste ou signalez le problème au fournisseur du contenu.",
        ],
      },
    ],
  },
  {
    slug: "proteger-vie-privee-appareils-connectes",
    title: "Protéger sa vie privée sur les appareils connectés",
    description:
      "Réglages essentiels pour limiter les données partagées par un téléviseur connecté, un boîtier ou une application multimédia.",
    category: "Confidentialité",
    readTime: "5 min",
    sections: [
      {
        heading: "Lire les réglages de confidentialité",
        paragraphs: [
          "Les appareils connectés peuvent traiter des données de compte, de diagnostic ou d’utilisation. Les détails dépendent du fabricant, des applications installées et des choix effectués lors de la configuration.",
          "Prenez le temps de consulter les paramètres de confidentialité et les avis de collecte de données. Désactivez les options facultatives que vous ne souhaitez pas utiliser, lorsque l’appareil le permet.",
        ],
      },
      {
        heading: "Sécuriser comptes et réseau",
        paragraphs: [
          "Utilisez un mot de passe unique pour chaque compte, activez les options de sécurité disponibles et installez les mises à jour provenant du fabricant. Protégez le réseau domestique avec un mot de passe robuste et une configuration recommandée par le fournisseur d’accès.",
          "N’entrez pas vos identifiants dans une application dont l’éditeur ou la provenance ne sont pas vérifiables. Retirez les comptes et réinitialisez l’appareil avant de le céder.",
        ],
      },
      {
        heading: "Faire des choix éclairés",
        paragraphs: [
          "Les pratiques de confidentialité varient d’un service à l’autre. Consultez les politiques du fabricant et des fournisseurs utilisés ; cet article constitue une information générale, pas un avis juridique ni un audit de produit.",
        ],
      },
    ],
  },
  {
    slug: "debit-internet-qualite-video",
    title: "Débit Internet et qualité vidéo : ce qu’il faut savoir",
    description:
      "Comprendre le rôle du débit, de la stabilité et des usages simultanés dans la lecture de vidéos en ligne.",
    category: "Réseau",
    readTime: "4 min",
    sections: [
      {
        heading: "Le débit ne fait pas tout",
        paragraphs: [
          "Le débit indique la quantité de données transférées pendant une période donnée, mais la qualité vidéo dépend aussi de la latence, des pertes de paquets, de la stabilité et de la capacité du réseau local.",
          "Un test de vitesse fournit une mesure ponctuelle vers un serveur donné. Il ne garantit pas que chaque service vidéo disposera du même débit à tout moment.",
        ],
      },
      {
        heading: "Tenir compte des usages simultanés",
        paragraphs: [
          "Les appels vidéo, jeux en ligne, téléchargements et autres écrans partagent la connexion du foyer. Lorsqu’ils se déroulent en même temps, la capacité disponible pour chaque appareil peut diminuer.",
          "Pour comparer les conditions, effectuez plusieurs tests à différents moments et sur l’appareil concerné. Si la lecture s’améliore en Ethernet, la couverture Wi-Fi peut être en cause.",
        ],
      },
      {
        heading: "Choisir la qualité adaptée",
        paragraphs: [
          "La résolution la plus élevée exige généralement davantage de données et un écran compatible. Utilisez les réglages proposés par le service autorisé et consultez ses recommandations techniques plutôt que de supposer qu’un débit unique convient à tous.",
        ],
      },
    ],
  },
  {
    slug: "verifier-droits-service-streaming",
    title: "Vérifier les droits d’un service de streaming avant de s’abonner",
    // Balise <title> uniquement (le titre complet dépasse 60 caractères) ; H1 et contenu inchangés
    seoTitle: "Streaming : vérifier les droits avant de s’abonner",
    description:
      "Une liste de vérifications utiles pour évaluer la transparence d’un service et la légitimité des contenus qu’il annonce.",
    category: "Conseils",
    readTime: "5 min",
    sections: [
      {
        heading: "Identifier le fournisseur",
        paragraphs: [
          "Recherchez le nom légal de l’entreprise, ses coordonnées vérifiables et des conditions contractuelles compréhensibles. L’absence d’informations essentielles rend difficile l’exercice de vos droits ou le traitement d’un litige.",
          "Vérifiez que le site décrit clairement le service, le prix total, la durée de l’offre, le renouvellement éventuel et les modalités de résiliation avant de payer.",
        ],
      },
      {
        heading: "Examiner les contenus annoncés",
        paragraphs: [
          "Un catalogue exceptionnellement vaste ou des événements premium proposés sans explication des droits peuvent justifier des vérifications supplémentaires. Demandez qui détient les autorisations de diffusion pour votre territoire.",
          "Une application de lecture, un lien technique ou une liste de chaînes ne constituent pas en eux-mêmes la preuve qu’un fournisseur est autorisé à distribuer les œuvres.",
        ],
      },
      {
        heading: "Conserver les informations utiles",
        paragraphs: [
          "Avant un achat, sauvegardez les conditions présentées, la confirmation de commande et les coordonnées de l’entreprise. Privilégiez les moyens de paiement qui offrent des justificatifs et ne communiquez jamais un code confidentiel ou un mot de passe.",
          "En cas de doute, abstenez-vous de souscrire et consultez les ressources officielles de protection des consommateurs de votre pays. Cet article est informatif et ne remplace pas un conseil juridique.",
        ],
      },
    ],
  },
  {
    slug: "mettre-a-jour-tv-et-applications",
    title: "Pourquoi mettre à jour son téléviseur et ses applications",
    description:
      "Les mises à jour corrigent parfois des problèmes, améliorent la sécurité et maintiennent la compatibilité des appareils connectés.",
    category: "Appareils",
    readTime: "4 min",
    sections: [
      {
        heading: "Des correctifs et des changements",
        paragraphs: [
          "Les mises à jour peuvent corriger des vulnérabilités, améliorer la stabilité ou modifier des fonctions. Leur contenu dépend de l’éditeur et du modèle ; consultez les notes de version lorsqu’elles sont disponibles.",
          "Un appareil qui n’est plus pris en charge peut cesser de recevoir des correctifs. Avant d’acheter un téléviseur ou un boîtier, vérifiez la durée de support annoncée par le fabricant.",
        ],
      },
      {
        heading: "Mettre à jour sans risque inutile",
        paragraphs: [
          "Activez les mises à jour depuis les réglages officiels de l’appareil ou sa boutique d’applications. Assurez-vous que l’alimentation est stable et suivez les instructions affichées jusqu’à la fin du processus.",
          "Évitez les fichiers de micrologiciel téléchargés depuis des forums ou des sites inconnus : une installation non officielle peut endommager l’appareil ou compromettre sa sécurité.",
        ],
      },
      {
        heading: "Vérifier après une mise à jour",
        paragraphs: [
          "Si une application se comporte différemment, redémarrez l’appareil, vérifiez les paramètres concernés et consultez l’aide du fabricant. La compatibilité et la disponibilité des applications peuvent évoluer au fil des versions.",
        ],
      },
    ],
  },
];
