const locales = ["en", "ar", "es", "fr", "de", "pt", "pt-pt", "tr", "zh", "ru", "hi", "ja"];

const legacyImageToolRedirects = locales.flatMap((locale) => [
  { source: `/${locale}/image-tools`, destination: `/${locale}`, permanent: true },
  { source: `/${locale}/image-tools/:path*`, destination: `/${locale}`, permanent: true },
]);

const retiredTennisRallyRedirects = locales.map((locale) => ({
  source: `/${locale}/games/tennis-rally`,
  destination: `/${locale}/games`,
  permanent: true,
}));

const nextConfig = {
  async redirects() {
    return [
      { source: "/image-tools", destination: "/", permanent: true },
      { source: "/image-tools/:path*", destination: "/", permanent: true },
      ...legacyImageToolRedirects,
      { source: "/games/tennis-rally", destination: "/games", permanent: true },
      ...retiredTennisRallyRedirects,
    ];
  },
};

export default nextConfig;
