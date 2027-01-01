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
  email: string;
  address: string;
}

/** `phone` is also the WhatsApp number, so it needs the country code. */
export const CONTACT: ContactDetails = {
  phone: '+91 82172 53506',
  email: 'stylishhoneinteriors2027@gmail.com',
  address: 'Vento Stays, near KPN Fresh, HRBR Layout,\nBengaluru - 560043, Karnataka, India',
};

/** Typed into the visitor's WhatsApp chat for them; they can edit it before sending. */
const WHATSAPP_MESSAGE = 'Hi, I would like to know more about your services.';

export const WHATSAPP_URL = `https://wa.me/${CONTACT.phone.replace(/\D/g, '')}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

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
