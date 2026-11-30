import { content } from './data';
import { LANG_PATH, LANGS, type Lang } from './i18n';

export const SITE_URL = 'https://evakerrigan.github.io/';
export const OG_IMAGE_URL = new URL('og-image.jpg', SITE_URL).href;

const OG_LOCALE: Record<Lang, string> = {
  ru: 'ru_RU',
  en: 'en_US',
};

const escapeAttr = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export const pageUrl = (lang: Lang) => new URL(LANG_PATH[lang], SITE_URL).href;

/**
 * schema.org Person markup: lets search engines and resume parsers read the
 * CV as structured data (name, role, skills, links) without parsing layout.
 */
export const buildPersonJsonLd = (lang: Lang) => {
  const { meta, profile, contacts, skills, jobs, education } = content[lang];

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: meta.jobTitle,
    description: profile.about,
    url: pageUrl(lang),
    image: new URL(profile.photo, SITE_URL).href,
    email: contacts.find((contact) => contact.type === 'email')?.label,
    sameAs: contacts
      .filter((contact) => contact.url.startsWith('http'))
      .map((contact) => contact.url),
    knowsAbout: [
      ...new Set([
        ...skills.flatMap((group) => group.items),
        ...jobs.flatMap((job) => job.stack ?? []),
      ]),
    ],
    alumniOf: [...new Set(education.map((item) => item.school))].map(
      (school) => ({ '@type': 'EducationalOrganization', name: school })
    ),
  };
};

/**
 * Canonical URL plus hreflang alternates, so search engines treat the two
 * pages as translations of one CV rather than duplicates.
 */
export const buildLangLinks = (lang: Lang) =>
  [
    `<link rel="canonical" href="${pageUrl(lang)}" />`,
    ...LANGS.map(
      (alt) =>
        `<link rel="alternate" hreflang="${alt}" href="${pageUrl(alt)}" />`
    ),
    `<link rel="alternate" hreflang="x-default" href="${pageUrl('ru')}" />`,
  ].join('\n    ');

/**
 * OpenGraph and Twitter card tags so link previews (Telegram, LinkedIn, X)
 * show localized title/description and the social preview image.
 */
export const buildOpenGraphTags = (lang: Lang) => {
  const { meta } = content[lang];
  const title = escapeAttr(meta.title);
  const description = escapeAttr(meta.description);
  const url = pageUrl(lang);

  return [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${OG_IMAGE_URL}" />`,
    `<meta property="og:image:width" content="1376" />`,
    `<meta property="og:image:height" content="768" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE_URL}" />`,
  ].join('\n    ');
};
