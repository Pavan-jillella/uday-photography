import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'UDAY Photography',
    short_name: 'UDAY',
    description: 'Premium cinematic photography for weddings, engagements, portraits, and events',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0a',
    theme_color: '#b4985a',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    screenshots: [
      {
        src: '/screenshots/home.jpg',
        sizes: '1280x720',
        type: 'image/jpeg',
      },
    ],
    categories: ['photography', 'lifestyle', 'business'],
    shortcuts: [
      {
        name: 'Book Now',
        short_name: 'Book',
        url: '/booking',
        description: 'Book a photography session',
      },
      {
        name: 'Portfolio',
        short_name: 'Portfolio',
        url: '/portfolio',
        description: 'View our portfolio',
      },
      {
        name: 'Client Portal',
        short_name: 'Portal',
        url: '/client-portal',
        description: 'Access your galleries',
      },
    ],
  };
}
