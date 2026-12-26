export const SITE_NAME = 'Stylish Home Interiors';

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

/** Shown above the home page heading. */
export const SERVICES = ['Space Planning', 'Modular Kitchen', '3D Visualizer'] as const;

interface ContactDetails {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
}

/**
 * TODO: fill in before launch. Write numbers with the country code, e.g. '+91 ...'.
 * While a value is empty, the contact page shows "Coming soon" for it. The floating
 * WhatsApp button becomes a link once `whatsapp` is set.
 */
export const CONTACT: ContactDetails = {
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
};

export const WHATSAPP_URL = CONTACT.whatsapp
  ? `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}`
  : undefined;

// TODO: replace the Facebook, YouTube and LinkedIn URLs with the real profiles before launch.
export const SOCIAL_LINKS = [
  {
    icon: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/stylis_home_interiors25/',
  },
  { icon: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/' },
  { icon: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/' },
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  {
    icon: 'pinterest',
    label: 'Pinterest',
    href: 'https://www.pinterest.com/stylishhoneinteriors2027/',
  },
] as const;

export type SocialIcon = (typeof SOCIAL_LINKS)[number]['icon'];
