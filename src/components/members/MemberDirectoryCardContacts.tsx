'use client';

import React from 'react';

export function normalizeWebsiteUrl(url?: string | null): string | null {
  const trimmed = (url || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

interface LeadershipPerson {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
}

interface MemberDirectoryCardContactsProps {
  president: LeadershipPerson;
  sg: LeadershipPerson;
  memberPhone?: string | null;
  memberEmail?: string | null;
  website?: string | null;
}

function LeadershipColumn({
  roleLabel,
  person,
}: {
  roleLabel: string;
  person: LeadershipPerson;
}) {
  const name = person.name?.trim() || '';
  const phone = person.phone?.trim() || '';
  const email = person.email?.trim() || '';

  return (
    <div style={{ minWidth: 0 }}>
      <div
        className="text-uppercase fw-bold text-primary mb-1"
        style={{ fontSize: '0.65rem', letterSpacing: '0.55px' }}
      >
        {roleLabel}
      </div>
      {name ? (
        <div
          className="fw-semibold text-dark mb-1"
          style={{ fontSize: '0.84rem', lineHeight: 1.3, overflowWrap: 'anywhere' }}
        >
          {name}
        </div>
      ) : (
        <div className="text-muted fst-italic mb-1" style={{ fontSize: '0.78rem' }}>
          Not listed
        </div>
      )}
      {phone && (
        <div className="mb-1" style={{ fontSize: '0.77rem', lineHeight: 1.35 }}>
          <a
            href={`tel:${phone}`}
            className="text-decoration-none text-secondary d-inline-flex align-items-center gap-1"
          >
            <i className="fas fa-phone text-muted" style={{ fontSize: '0.7rem' }} />
            <span>{phone}</span>
          </a>
        </div>
      )}
      {email && (
        <div style={{ fontSize: '0.77rem', lineHeight: 1.35, overflowWrap: 'anywhere' }}>
          <a
            href={`mailto:${email}`}
            className="text-decoration-none text-primary d-inline-flex align-items-start gap-1"
            style={{ overflowWrap: 'anywhere' }}
          >
            <i
              className="fas fa-envelope text-muted mt-1 flex-shrink-0"
              style={{ fontSize: '0.7rem' }}
            />
            <span style={{ overflowWrap: 'anywhere' }}>{email}</span>
          </a>
        </div>
      )}
    </div>
  );
}

export default function MemberDirectoryCardContacts({
  president,
  sg,
  memberPhone,
  memberEmail,
  website,
}: MemberDirectoryCardContactsProps) {
  const cleanMemberPhone = memberPhone?.trim() || '';
  const cleanMemberEmail = memberEmail?.trim() || '';
  const websiteHref = normalizeWebsiteUrl(website);

  const hasLeadership =
    Boolean(president.name?.trim() || president.phone?.trim() || president.email?.trim()) ||
    Boolean(sg.name?.trim() || sg.phone?.trim() || sg.email?.trim());

  const hasFooter = Boolean(cleanMemberPhone || cleanMemberEmail || websiteHref);

  return (
    <div className="d-flex flex-column gap-2 mt-auto">
      {hasLeadership && (
        <div
          className="rounded-3 p-2 p-sm-3"
          style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}
        >
          <div className="row g-2 g-sm-3">
            <div className="col-12 col-sm-6">
              <LeadershipColumn roleLabel="President" person={president} />
            </div>
            <div className="col-12 col-sm-6 member-sg-col pt-2 pt-sm-0">
              <style jsx>{`
                .member-sg-col {
                  border-top: 1px solid #e2e8f0;
                }
                @media (min-width: 576px) {
                  .member-sg-col {
                    border-top: none;
                    border-left: 1px solid #e2e8f0;
                    padding-left: 0.75rem;
                  }
                }
              `}</style>
              <LeadershipColumn roleLabel="Secretary General (SG)" person={sg} />
            </div>
          </div>
        </div>
      )}

      {hasFooter && (
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top">
          <div className="d-flex flex-wrap align-items-center gap-3" style={{ minWidth: 0 }}>
            {cleanMemberPhone && (
              <a
                href={`tel:${cleanMemberPhone}`}
                className="text-decoration-none text-dark d-inline-flex align-items-center gap-1"
                style={{ fontSize: '0.79rem', fontWeight: 500 }}
              >
                <i className="fas fa-phone text-primary" style={{ fontSize: '0.72rem' }} />
                <span>{cleanMemberPhone}</span>
              </a>
            )}
            {cleanMemberEmail && (
              <a
                href={`mailto:${cleanMemberEmail}`}
                className="text-decoration-none text-primary d-inline-flex align-items-center gap-1"
                style={{ fontSize: '0.79rem', fontWeight: 500, overflowWrap: 'anywhere' }}
              >
                <i className="fas fa-envelope text-primary" style={{ fontSize: '0.72rem' }} />
                <span style={{ overflowWrap: 'anywhere' }}>{cleanMemberEmail}</span>
              </a>
            )}
          </div>

          {websiteHref && (
            <a
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold ms-auto"
              style={{ fontSize: '0.76rem', whiteSpace: 'nowrap' }}
            >
              Website <i className="fas fa-external-link-alt ms-1" style={{ fontSize: '0.68rem' }} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
