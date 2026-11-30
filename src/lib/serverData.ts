/**
 * Server-side data fetchers for SSR pages.
 * These run on the server only — never imported from client components.
 */
import { prisma } from '@/lib/prisma';

export interface SSRHomeData {
  news: Array<{
    id: string;
    title: string;
    date: string;
    category: string;
    status: string;
    img: string;
    desc: string;
    content: string;
    slug: string;
    createdAt: string | null;
    updatedAt: string | null;
  }>;
  athletes: Array<{
    id: string;
    name: string;
    sport: string;
    status: string;
    country: string;
    avatar: string;
    desc: string;
    achievements: string | null;
  }>;
  sports: Array<{
    id: string;
    slug: string;
    title: string;
    img: string;
    desc: string;
  }>;
  events: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    endDate: string;
    location: string;
    category: string;
    status: string;
    img: string;
    featured: boolean;
    resultsSummary: string | null;
    results: string | null;
    createdAt: string | null;
    updatedAt: string | null;
  }>;
  partners: Array<{
    id: string;
    name: string;
    logo: string;
    website: string;
    category: string;
    order: number;
    active: boolean;
  }>;
  dpscoContacts: Array<{
    id: string;
    province: string;
    district: string;
    coordinator: string;
    phone: string;
    email: string;
    presidentName: string | null;
    presidentPhone: string | null;
    presidentEmail: string | null;
    sgName: string | null;
    sgPhone: string | null;
    sgEmail: string | null;
    website: string | null;
    active: boolean;
  }>;
  npcClubs: Array<{
    id: string;
    name: string;
    location: string;
    order: number;
    active: boolean;
  }>;
  npcAssociations: Array<{
    id: string;
    name: string;
    acronym: string;
    active: boolean;
  }>;
  siteContentMap: Record<string, string>;
  socialLinks: Array<{
    id: string;
    platform: string;
    url: string;
    icon: string;
    active: boolean;
    order: number;
  }>;
}

function serializeDate(d: Date | null | undefined): string | null {
  if (!d) return null;
  return d instanceof Date ? d.toISOString() : String(d);
}

export async function getHomeSSRData(): Promise<SSRHomeData> {
  const [
    newsRaw,
    athletesRaw,
    sportsRaw,
    eventsRaw,
    partnersRaw,
    dpscoRaw,
    clubsRaw,
    associationsRaw,
    siteContentRaw,
    socialLinksRaw,
  ] = await Promise.all([
    prisma.newsArticle.findMany({
      where: { status: 'Published' },
      take: 10,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.athlete.findMany({
      where: { status: 'Active' },
      take: 20,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.sportDiscipline.findMany({
      orderBy: { title: 'asc' },
    }),
    prisma.event.findMany({
      where: { status: { in: ['Upcoming', 'Ongoing'] } },
      take: 10,
      orderBy: { date: 'asc' },
    }),
    prisma.partner.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    }),
    prisma.dpscoContact.findMany({
      where: { active: true },
    }),
    prisma.npcClub.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    }),
    prisma.npcAssociation.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    }),
    prisma.siteContent.findMany(),
    prisma.socialLink.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    }),
  ]);

  const siteContentMap: Record<string, string> = {};
  for (const item of siteContentRaw) {
    if (item.value !== undefined && item.value !== null) {
      siteContentMap[item.key] = item.value;
    }
  }

  return {
    news: newsRaw.map((n) => ({
      id: n.id,
      title: n.title,
      date: n.date,
      category: n.category,
      status: n.status,
      img: n.img,
      desc: n.desc,
      content: n.content,
      slug: n.slug,
      createdAt: serializeDate(n.createdAt),
      updatedAt: serializeDate(n.updatedAt),
    })),
    athletes: athletesRaw.map((a) => ({
      id: a.id,
      name: a.name,
      sport: a.sport,
      status: a.status,
      country: a.country,
      avatar: a.avatar,
      desc: a.desc,
      achievements: a.achievements ?? null,
    })),
    sports: sportsRaw.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      img: s.img,
      desc: s.desc,
    })),
    events: eventsRaw.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      date: e.date,
      endDate: e.endDate,
      location: e.location,
      category: e.category,
      status: e.status,
      img: e.img,
      featured: e.featured,
      resultsSummary: e.resultsSummary ?? null,
      results: e.results ?? null,
      createdAt: serializeDate(e.createdAt),
      updatedAt: serializeDate(e.updatedAt),
    })),
    partners: partnersRaw.map((p) => ({
      id: p.id,
      name: p.name,
      logo: p.logo,
      website: p.website,
      category: p.category,
      order: p.order,
      active: p.active,
    })),
    dpscoContacts: dpscoRaw.map((d) => ({
      id: d.id,
      province: d.province,
      district: d.district,
      coordinator: d.coordinator,
      phone: d.phone,
      email: d.email,
      presidentName: d.presidentName ?? null,
      presidentPhone: d.presidentPhone ?? null,
      presidentEmail: d.presidentEmail ?? null,
      sgName: d.sgName ?? null,
      sgPhone: d.sgPhone ?? null,
      sgEmail: d.sgEmail ?? null,
      website: d.website ?? null,
      active: d.active,
    })),
    npcClubs: clubsRaw.map((c) => ({
      id: c.id,
      name: c.name,
      location: c.location,
      order: c.order,
      active: c.active,
    })),
    npcAssociations: associationsRaw.map((a) => ({
      id: a.id,
      name: a.name,
      acronym: a.acronym,
      active: a.active,
    })),
    siteContentMap,
    socialLinks: socialLinksRaw.map((s) => ({
      id: s.id,
      platform: s.platform,
      url: s.url,
      icon: s.icon,
      active: s.active,
      order: s.order,
    })),
  };
}

export interface SSRArticleData {
  article: {
    id: string;
    title: string;
    date: string;
    category: string;
    status: string;
    img: string;
    desc: string;
    content: string;
    slug: string;
    createdAt: string | null;
    updatedAt: string | null;
  } | null;
}

export async function getArticleSSRData(slugParam: string): Promise<SSRArticleData> {
  // Normalize the slug for lookup
  let decoded = slugParam;
  try { decoded = decodeURIComponent(slugParam); } catch {}

  const article = await prisma.newsArticle.findFirst({
    where: {
      status: 'Published',
      OR: [
        { slug: slugParam },
        { slug: decoded },
        { id: slugParam },
      ],
    },
  });

  if (!article) return { article: null };

  return {
    article: {
      id: article.id,
      title: article.title,
      date: article.date,
      category: article.category,
      status: article.status,
      img: article.img,
      desc: article.desc,
      content: article.content,
      slug: article.slug,
      createdAt: serializeDate(article.createdAt),
      updatedAt: serializeDate(article.updatedAt),
    },
  };
}
