import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';
import {
  SITE_CONFIG,
  GLOBAL_KEYWORDS,
  getOrganizationJsonLd,
  getWebSiteJsonLd,
} from '@/lib/seo';
import { getHomeSSRData, type SSRHomeData } from '@/lib/serverData';

// Revalidate every 5 minutes so Google always gets fresh content
export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: 'NPC Rwanda - National Paralympic Committee of Rwanda | Official Website',
  },
  description:
    "Official website of the National Paralympic Committee of Rwanda (NPC Rwanda), based in Kigali, Rwanda. Empowering Rwandan para-athletes in sitting volleyball, para-athletics, and more — Rwanda's voice in the Paralympic movement.",
  alternates: {
    canonical: 'https://npcrwanda.org',
  },
  keywords: [
    'National Paralympic Committee of Rwanda',
    'NPC Rwanda',
    'NPCRwanda',
    'npcrwanda.org',
    'Rwanda Paralympic Committee',
    'Comité National Paralympique du Rwanda',
    'Sitting Volleyball Rwanda',
    'Para Athletics Rwanda',
    'Amahoro National Stadium',
    ...GLOBAL_KEYWORDS,
  ],
  openGraph: {
    title: 'National Paralympic Committee of Rwanda (NPC Rwanda) | Official Website',
    description:
      'Official website of the National Paralympic Committee of Rwanda (NPC Rwanda). Dedicated to Paralympic sports, sitting volleyball, empowering Rwandan para-athletes, and driving national inclusion through athletic excellence.',
    url: 'https://npcrwanda.org',
    siteName: 'National Paralympic Committee of Rwanda (NPC Rwanda)',
    locale: 'en_RW',
    type: 'website',
    images: [
      {
        url: 'https://npcrwanda.org/assets/img/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'National Paralympic Committee of Rwanda (NPC Rwanda)',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'National Paralympic Committee of Rwanda (NPC Rwanda)',
    description:
      'Official website of the National Paralympic Committee of Rwanda (NPC Rwanda). Empowering Rwandan para-athletes and fostering inclusion through athletic excellence.',
    site: '@npcrwanda',
    creator: '@npcrwanda',
    images: ['https://npcrwanda.org/assets/img/og-default.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function HomePage() {
  const organizationSchema = getOrganizationJsonLd();
  const websiteSchema = getWebSiteJsonLd();

  // Fetch data server-side so Googlebot sees real content in the initial HTML
  let ssrData: SSRHomeData | null = null;
  try {
    ssrData = await getHomeSSRData();
  } catch (err) {
    // If the DB is unavailable at build/render time, degrade gracefully to client-only rendering
    console.error('[HomePage SSR] Failed to fetch server data:', err);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <HomeClient initialData={ssrData} />
    </>
  );
}
