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
  name: z.string().trim().min(1, 'Name is required'),
  acronym: z.string().trim().min(1, 'Acronym is required'),
  desc: z.string().trim().min(1, 'Description is required'),
  activities: z.array(z.string()),
  icon: z.string().trim().min(1, 'Icon is required'),
  order: z.number().int().default(0),
  active: z.boolean().default(true),
  phone: optionalString,
  email: optionalEmail,
  presidentName: optionalString,
  presidentPhone: optionalString,
  presidentEmail: optionalEmail,
  sgName: optionalString,
  sgPhone: optionalString,
  sgEmail: optionalEmail,
  website: optionalString,
});

function normalizeAssociationPayload(parsed: z.infer<typeof schema>) {
  const cleanOpt = (v?: string | null) => (v && v.trim() ? v.trim() : null);
  return {
    name: parsed.name.trim(),
    acronym: parsed.acronym.trim(),
    desc: parsed.desc.trim(),
    activities: parsed.activities.map((a) => a.trim()).filter(Boolean),
    icon: parsed.icon.trim(),
    order: parsed.order,
    active: parsed.active,
    phone: cleanOpt(parsed.phone),
    email: cleanOpt(parsed.email),
    presidentName: cleanOpt(parsed.presidentName),
    presidentPhone: cleanOpt(parsed.presidentPhone),
    presidentEmail: cleanOpt(parsed.presidentEmail),
    sgName: cleanOpt(parsed.sgName),
    sgPhone: cleanOpt(parsed.sgPhone),
    sgEmail: cleanOpt(parsed.sgEmail),
    website: cleanOpt(parsed.website),
  };
}

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const body = await request.json();
    const parsed = schema.parse(body);

    const result = await prisma.npcAssociation.update({
      where: { id: params.id },
      data: normalizeAssociationPayload(parsed),
    });
    return NextResponse.json(result);
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Failed to update association' }, { status: 500 });
  }
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    await prisma.npcAssociation.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Failed to delete association' }, { status: 500 });
  }
}
