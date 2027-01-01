import type { ImageMetadata } from 'astro';

/**
 * The portfolio as a tree, where each entry becomes a page under /portfolio. Residential goes
 * section → style → client. An entry without `children`, such as Commercial, shows its own photos.
 *
 * To add a client, put the photos in src/assets/portfolio/<section>/<style>/<client>/ and add the client
 * below with the same folder name as `slug`. Name photos like `01-living-room.jpg`: the number sets the
 * order, the first photo is the client's cover, and the rest of the name becomes the caption.
 */
interface Entry {
  slug: string;
  title: string;
  /** Path inside src/assets/portfolio. Defaults to the first photo found inside this entry. */
  cover?: string;
  children?: Entry[];
}

const SECTIONS: Entry[] = [
  {
    slug: 'residential',
    title: 'Residential',
    cover: 'residential/modern-luxury/sandeep-residence/02-living-room.jpg',
    children: [
      {
        slug: 'modern-luxury',
        title: 'Modern Luxury',
        cover: 'residential/modern-luxury/sandeep-residence/03-living-room-facing-the-tv-wall.jpg',
        children: [{ slug: 'sandeep-residence', title: 'Sandeep Residence' }],
      },
      {
        slug: 'modern-contemporary',
        title: 'Modern Contemporary',
        cover: 'residential/modern-contemporary/bharath-residence/02-tv-wall.jpg',
        children: [
          { slug: 'bharath-residence', title: 'Bharath Residence' },
          { slug: 'mr-sachin', title: 'Mr. Sachin' },
        ],
      },
      {
        slug: 'traditional',
        title: 'Traditional',
        cover: 'residential/traditional/mr-kiran-residence/02-living-room-seating.jpg',
        children: [
          { slug: 'mr-kiran-residence', title: 'Mr. Kiran Residence' },
          { slug: 'ms-savitha-and-family', title: 'Ms. Savitha and Family' },
          { slug: 'mr-girish', title: 'Mr. Girish' },
          { slug: 'mr-darshan', title: 'Mr. Darshan' },
        ],
      },
      {
        slug: 'european',
        title: 'European',
        cover: 'residential/european/vinayak/02-bedroom.jpg',
        children: [{ slug: 'vinayak', title: 'Vinayak' }],
      },
    ],
  },
  { slug: 'commercial', title: 'Commercial' },
];

export interface Photo {
  image: ImageMetadata;
  caption: string;
}

export interface PortfolioPage {
  title: string;
  href: string;
  cover: ImageMetadata;
  children: PortfolioPage[];
  /** Empty when the page has children. */
  photos: Photo[];
}

const ROOT = '/src/assets/portfolio/';

const images = import.meta.glob<ImageMetadata>('/src/assets/portfolio/**/*.jpg', {
  eager: true,
  import: 'default',
});

/** '01-living-room.jpg' → 'Living room' */
function toCaption(path: string) {
  const words = path
    .slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.'))
    .replace(/^\d+-/, '')
    .replaceAll('-', ' ')
    .replace(/\btv\b/, 'TV');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function toPage(entry: Entry, parentPath = ''): PortfolioPage {
  const path = `${parentPath}${entry.slug}/`;
  const children = (entry.children ?? []).map((child) => toPage(child, path));
  const photos = entry.children
    ? []
    : Object.keys(images)
        .filter((file) => file.startsWith(ROOT + path))
        .sort()
        .map((file) => ({ image: images[file], caption: toCaption(file) }));

  const cover = entry.cover ? images[ROOT + entry.cover] : (photos[0]?.image ?? children[0]?.cover);
  if (!cover)
    throw new Error(`No photo found for "${entry.title}" in ${ROOT}${entry.cover ?? path}`);

  return {
    title: entry.title,
    href: `/portfolio/${path.slice(0, -1)}`,
    cover,
    children,
    photos,
  };
}

const sections = SECTIONS.map((section) => toPage(section));

export const PORTFOLIO: PortfolioPage = {
  title: 'Portfolio',
  href: '/portfolio',
  cover: sections[0].cover,
  children: sections,
  photos: [],
};
