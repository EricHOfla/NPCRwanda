import { prisma } from './prisma';

let migrationExecuted = false;
let migrationRunningPromise: Promise<void> | null = null;

const MIGRATION_STATEMENTS = [
  // 1. Table creation statements (safe if already exist)
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT PRIMARY KEY,
    "email" TEXT UNIQUE NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'EDITOR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Athlete" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "sport" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "country" TEXT NOT NULL DEFAULT 'Rwanda',
    "avatar" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "NewsArticle" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "img" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "slug" TEXT UNIQUE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Career" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "applicants" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'Open',
    "desc" TEXT NOT NULL,
    "slug" TEXT UNIQUE NOT NULL,
    "deadline" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Leader" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "avatar" TEXT NOT NULL,
    "committee" TEXT NOT NULL DEFAULT 'Board of Directors',
    "email" TEXT,
    "phone" TEXT,
    "impairment" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "SportDiscipline" (
    "id" TEXT PRIMARY KEY,
    "slug" TEXT UNIQUE NOT NULL,
    "title" TEXT NOT NULL,
    "img" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Event" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "endDate" TEXT NOT NULL DEFAULT '',
    "location" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'National',
    "status" TEXT NOT NULL DEFAULT 'Upcoming',
    "img" TEXT NOT NULL DEFAULT 'sports-hero.jpg',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Partner" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "website" TEXT NOT NULL DEFAULT '',
    "category" TEXT NOT NULL DEFAULT 'Government Sector',
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "GovernanceDocument" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL DEFAULT '#',
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "GovernancePolicy" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL DEFAULT '#',
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "SiteContent" (
    "id" TEXT PRIMARY KEY,
    "key" TEXT UNIQUE NOT NULL,
    "value" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'text',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "ContactInfo" (
    "id" TEXT PRIMARY KEY,
    "address" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mapUrl" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "ContactMessage" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "SocialLink" (
    "id" TEXT PRIMARY KEY,
    "platform" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "SystemSetting" (
    "id" TEXT PRIMARY KEY,
    "key" TEXT UNIQUE NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "SystemComponent" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "VolunteerApplication" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "skills" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "JobApplication" (
    "id" TEXT PRIMARY KEY,
    "careerId" TEXT,
    "careerTitle" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "coverLetter" TEXT NOT NULL,
    "resumeUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "DonationInquiry" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "supportType" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "DonationPayment" (
    "id" TEXT PRIMARY KEY,
    "txRef" TEXT NOT NULL UNIQUE,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'RWF',
    "supportType" TEXT NOT NULL,
    "frequency" TEXT NOT NULL DEFAULT 'One-time',
    "anonymous" BOOLEAN NOT NULL DEFAULT false,
    "paymentMethod" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "provider" TEXT NOT NULL DEFAULT 'FLUTTERWAVE',
    "providerId" BIGINT,
    "providerRef" TEXT,
    "checkoutUrl" TEXT,
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" TIMESTAMP(3)
  )`,
  `CREATE INDEX IF NOT EXISTS "DonationPayment_status_idx" ON "DonationPayment"("status")`,
  `CREATE INDEX IF NOT EXISTS "DonationPayment_createdAt_idx" ON "DonationPayment"("createdAt")`,
  `CREATE INDEX IF NOT EXISTS "DonationPayment_email_idx" ON "DonationPayment"("email")`,
  `CREATE TABLE IF NOT EXISTS "DonationPaymentLog" (
    "id" TEXT PRIMARY KEY,
    "donationPaymentId" TEXT,
    "txRef" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "DonationPaymentLog_txRef_createdAt_idx" ON "DonationPaymentLog"("txRef", "createdAt")`,
  `CREATE INDEX IF NOT EXISTS "DonationPaymentLog_event_createdAt_idx" ON "DonationPaymentLog"("event", "createdAt")`,
  `CREATE INDEX IF NOT EXISTS "DonationPaymentLog_status_createdAt_idx" ON "DonationPaymentLog"("status", "createdAt")`,

  `CREATE TABLE IF NOT EXISTS "MediaAsset" (
    "id" TEXT PRIMARY KEY,
    "filename" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "NpcAssociation" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "acronym" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "activities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "icon" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "NpcClub" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "NpcFederation" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "website" TEXT,
    "role" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "DpscoContact" (
    "id" TEXT PRIMARY KEY,
    "province" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "coordinator" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Subscriber" (
    "id" TEXT PRIMARY KEY,
    "email" TEXT UNIQUE NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "categories" TEXT[] DEFAULT ARRAY['news', 'events', 'careers', 'announcements']::TEXT[],
    "token" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,

  // 2. Incremental column additions (self-healing for columns added over time)
  `ALTER TABLE "Career" ADD COLUMN IF NOT EXISTS "deadline" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "presidentName" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "presidentPhone" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "presidentEmail" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "sgName" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "sgPhone" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "sgEmail" TEXT`,
  `ALTER TABLE "DpscoContact" ADD COLUMN IF NOT EXISTS "website" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "phone" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "email" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "presidentName" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "presidentPhone" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "presidentEmail" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "sgName" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "sgPhone" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "sgEmail" TEXT`,
  `ALTER TABLE "NpcAssociation" ADD COLUMN IF NOT EXISTS "website" TEXT`,
  `ALTER TABLE "Career" ADD COLUMN IF NOT EXISTS "applicants" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Career" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'Open'`,
  `ALTER TABLE "Leader" ADD COLUMN IF NOT EXISTS "order" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Leader" ADD COLUMN IF NOT EXISTS "committee" TEXT NOT NULL DEFAULT 'Board of Directors'`,
  `ALTER TABLE "Leader" ADD COLUMN IF NOT EXISTS "email" TEXT`,
  `ALTER TABLE "Leader" ADD COLUMN IF NOT EXISTS "phone" TEXT`,
  `ALTER TABLE "Leader" ADD COLUMN IF NOT EXISTS "impairment" TEXT`,
  `ALTER TABLE "NewsArticle" ADD COLUMN IF NOT EXISTS "content" TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE "NewsArticle" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'Draft'`,
  `ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "endDate" TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "category" TEXT NOT NULL DEFAULT 'National'`,
  `ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'Upcoming'`,
  `ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "featured" BOOLEAN NOT NULL DEFAULT false`,
  `ALTER TABLE "Partner" ADD COLUMN IF NOT EXISTS "order" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Partner" ADD COLUMN IF NOT EXISTS "active" BOOLEAN NOT NULL DEFAULT true`,
  `ALTER TABLE "GovernanceDocument" ADD COLUMN IF NOT EXISTS "order" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "GovernanceDocument" ADD COLUMN IF NOT EXISTS "published" BOOLEAN NOT NULL DEFAULT true`,
  `ALTER TABLE "GovernancePolicy" ADD COLUMN IF NOT EXISTS "order" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "GovernancePolicy" ADD COLUMN IF NOT EXISTS "published" BOOLEAN NOT NULL DEFAULT true`,
  `ALTER TABLE "SocialLink" ADD COLUMN IF NOT EXISTS "order" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "SocialLink" ADD COLUMN IF NOT EXISTS "active" BOOLEAN NOT NULL DEFAULT true`,
  `ALTER TABLE "JobApplication" ADD COLUMN IF NOT EXISTS "careerId" TEXT`,
  `ALTER TABLE "JobApplication" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'Pending'`,
  `ALTER TABLE "JobApplication" ADD COLUMN IF NOT EXISTS "read" BOOLEAN NOT NULL DEFAULT false`,
  `ALTER TABLE "Subscriber" ADD COLUMN IF NOT EXISTS "categories" TEXT[] DEFAULT ARRAY['news', 'events', 'careers', 'announcements']::TEXT[]`,
  `ALTER TABLE "Subscriber" ADD COLUMN IF NOT EXISTS "token" TEXT`,
  `CREATE TABLE IF NOT EXISTS "TrainingProgram" (
    "id" TEXT PRIMARY KEY, "title" TEXT NOT NULL, "sport" TEXT NOT NULL, "description" TEXT NOT NULL,
    "location" TEXT NOT NULL, "schedule" TEXT NOT NULL DEFAULT '', "startDate" TEXT NOT NULL DEFAULT '',
    "endDate" TEXT NOT NULL DEFAULT '', "eligibility" TEXT NOT NULL DEFAULT '', "contactEmail" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Draft', "featured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "TrainingProgram_status_idx" ON "TrainingProgram"("status")`,
  `CREATE INDEX IF NOT EXISTS "TrainingProgram_sport_idx" ON "TrainingProgram"("sport")`,
  `CREATE TABLE IF NOT EXISTS "CompetitionResult" (
    "id" TEXT PRIMARY KEY, "eventTitle" TEXT NOT NULL, "competitionDate" TEXT NOT NULL,
    "athleteName" TEXT NOT NULL, "sport" TEXT NOT NULL, "category" TEXT NOT NULL DEFAULT '',
    "position" TEXT NOT NULL DEFAULT '', "medal" TEXT NOT NULL DEFAULT '', "result" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '', "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "CompetitionResult_published_idx" ON "CompetitionResult"("published")`,
  `CREATE INDEX IF NOT EXISTS "CompetitionResult_competitionDate_idx" ON "CompetitionResult"("competitionDate")`,
  `CREATE INDEX IF NOT EXISTS "CompetitionResult_sport_idx" ON "CompetitionResult"("sport")`,
  `CREATE TABLE IF NOT EXISTS "AthleteEnquiry" (
    "id" TEXT PRIMARY KEY, "fullName" TEXT NOT NULL, "email" TEXT NOT NULL, "phone" TEXT NOT NULL,
    "district" TEXT NOT NULL, "sport" TEXT NOT NULL, "ageRange" TEXT NOT NULL DEFAULT '',
    "message" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'New',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "AthleteEnquiry_status_idx" ON "AthleteEnquiry"("status")`,
  `CREATE INDEX IF NOT EXISTS "AthleteEnquiry_createdAt_idx" ON "AthleteEnquiry"("createdAt")`,
  `CREATE TABLE IF NOT EXISTS "EventRegistration" (
    "id" TEXT PRIMARY KEY, "eventId" TEXT NOT NULL, "eventTitle" TEXT NOT NULL,
    "fullName" TEXT NOT NULL, "email" TEXT NOT NULL, "phone" TEXT NOT NULL,
    "organization" TEXT NOT NULL DEFAULT '', "accessibilityNeeds" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "EventRegistration_eventId_idx" ON "EventRegistration"("eventId")`,
  `CREATE INDEX IF NOT EXISTS "EventRegistration_status_idx" ON "EventRegistration"("status")`,
  `CREATE TABLE IF NOT EXISTS "SponsorInquiry" (
    "id" TEXT PRIMARY KEY, "organization" TEXT NOT NULL, "contactName" TEXT NOT NULL,
    "email" TEXT NOT NULL, "phone" TEXT NOT NULL DEFAULT '', "supportType" TEXT NOT NULL,
    "message" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'New',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "SponsorInquiry_status_idx" ON "SponsorInquiry"("status")`,
  `CREATE INDEX IF NOT EXISTS "SponsorInquiry_createdAt_idx" ON "SponsorInquiry"("createdAt")`,
  `CREATE TABLE IF NOT EXISTS "GalleryItem" (
    "id" TEXT PRIMARY KEY, "title" TEXT NOT NULL, "description" TEXT NOT NULL DEFAULT '',
    "mediaUrl" TEXT NOT NULL, "mediaType" TEXT NOT NULL DEFAULT 'image', "category" TEXT NOT NULL DEFAULT 'General',
    "eventDate" TEXT NOT NULL DEFAULT '', "published" BOOLEAN NOT NULL DEFAULT false, "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "GalleryItem_published_idx" ON "GalleryItem"("published")`,
  `CREATE INDEX IF NOT EXISTS "GalleryItem_category_idx" ON "GalleryItem"("category")`,
];

async function runAutoMigration(): Promise<void> {
  if (migrationExecuted) return;

  for (const statement of MIGRATION_STATEMENTS) {
    try {
      await prisma.$executeRawUnsafe(statement);
    } catch {
      // Ignore if table/column exists or syntax variation across PG versions
    }
  }

  // This compatibility layer performs additive schema DDL only.
  // It never inserts, updates, or deletes application records.

  migrationExecuted = true;
}

export function ensureAutoMigrated(): Promise<void> {
  if (migrationExecuted) return Promise.resolve();

  if (!migrationRunningPromise) {
    migrationRunningPromise = runAutoMigration()
      .catch((err) => {
        console.error('[AutoMigrate] Migration warning:', err);
      })
      .finally(() => {
        migrationRunningPromise = null;
      });
  }

  return migrationRunningPromise;
}

