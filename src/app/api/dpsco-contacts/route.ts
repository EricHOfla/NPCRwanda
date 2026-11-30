import { NextRequest, NextResponse } from 'next/server';
import { authorizeRequest } from '@/lib/rbac-server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const optionalString = z.string().trim().optional().nullable();
const optionalEmail = z
  .string()
  .trim()
  .email('Invalid email address')
  .or(z.literal(''))
  .optional()
  .nullable();

const schema = z.object({
  id: z.string().optional(),
  province: z.string().trim().min(1, 'Province is required'),
  district: z.string().trim().min(1, 'District is required'),
  coordinator: z.string().trim().optional().default(''),
  phone: z.string().trim().optional().default(''),
  email: z.string().trim().email('Invalid member email').or(z.literal('')).optional().default(''),
  presidentName: optionalString,
  presidentPhone: optionalString,
  presidentEmail: optionalEmail,
  sgName: optionalString,
  sgPhone: optionalString,
  sgEmail: optionalEmail,
  website: optionalString,
  active: z.boolean().default(true),
});

function normalizeDpscoPayload(parsed: z.infer<typeof schema>) {
  const cleanOpt = (v?: string | null) => (v && v.trim() ? v.trim() : null);
  const presidentName = cleanOpt(parsed.presidentName);
  const coordinator = parsed.coordinator?.trim() || presidentName || '';

  return {
    province: parsed.province.trim(),
    district: parsed.district.trim(),
    coordinator,
    phone: parsed.phone?.trim() || '',
    email: parsed.email?.trim() || '',
    presidentName,
    presidentPhone: cleanOpt(parsed.presidentPhone),
    presidentEmail: cleanOpt(parsed.presidentEmail),
    sgName: cleanOpt(parsed.sgName),
    sgPhone: cleanOpt(parsed.sgPhone),
    sgEmail: cleanOpt(parsed.sgEmail),
    website: cleanOpt(parsed.website),
    active: parsed.active,
  };
}

export async function GET(request: NextRequest) {
  try {
    const showAll =
      request.nextUrl.searchParams.get('active') === 'all' ||
      request.nextUrl.searchParams.get('scope') === 'admin';
    if (showAll) {
      const auth = await authorizeRequest(request, 'members.view');
      if (!auth.authorized) return auth.response;
    }
    const data = await prisma.dpscoContact.findMany({
      where: showAll ? undefined : { active: true },
      orderBy: [{ province: 'asc' }, { district: 'asc' }],
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.parse(body);
    const result = await prisma.dpscoContact.create({
      data: normalizeDpscoPayload(parsed),
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error('Create error:', error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
