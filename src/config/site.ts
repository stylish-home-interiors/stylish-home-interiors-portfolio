export const SITE_NAME = 'Stylish Home Interiors';

/** Each `id` must match the `id` of a <section> on the home page. */
export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;

// TODO: replace with the real profile URLs before launch.
export const SOCIAL_LINKS = [
  { icon: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/' },
  { icon: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/' },
  { icon: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/' },
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  { icon: 'pinterest', label: 'Pinterest', href: 'https://www.pinterest.com/' },
] as const;

export type SocialIcon = (typeof SOCIAL_LINKS)[number]['icon'];
