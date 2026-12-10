import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Évite de charger l'intégralité de recharts : seuls les modules utilisés
    // sont inclus dans le bundle.
    optimizePackageImports: ["recharts"],
    // Cache du routeur client : les pages déjà visitées restent affichées
    // instantanément lors des navigations arrière/avant.
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  // `cacheComponents` (nouveau modèle de cache serveur / PPR de Next 16) est
  // volontairement désactivé : cette application est un client SPA — données
  // fictives et authentification locale (localStorage) — dont TOUTES les pages
  // de l'espace connecté sont des composants « use client » rendus côté client
  // derrière AuthGuard. Ce modèle est conçu pour du contenu cacheable côté
  // serveur ; il n'apporte ici aucun bénéfice et sa validation « navigation
  // instantanée » signalait en permanence l'erreur « segment dropped from
  // rendering » sur l'espace protégé (le garde ne peut pas prérendre une page
  // dont la session n'est pas encore résolue). Le mode standard de Next.js
  // s'applique, sans cette classe d'erreurs.
  //
  // Si l'on souhaite réactiver PPR plus tard (pour les pages publiques), il
  // faudra passer chaque page protégée par un Server Component fin qui exporte
  // `instant = false`, car un composant « use client » ne peut pas l'exporter.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
