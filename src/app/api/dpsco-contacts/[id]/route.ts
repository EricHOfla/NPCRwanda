import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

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

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const body = await request.json();
    const parsed = schema.parse(body);

    const result = await prisma.dpscoContact.update({
      where: { id: params.id },
      data: normalizeDpscoPayload(parsed),
    });
    return NextResponse.json(result);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    await prisma.dpscoContact.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
