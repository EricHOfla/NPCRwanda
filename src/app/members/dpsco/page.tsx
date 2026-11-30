'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useData } from '@/context/DataContext';

const DEFAULT_PROVINCES = [
  'Kigali City',
  'Northern Province',
  'Southern Province',
  'Eastern Province',
  'Western Province',
];

function normalizeWebsiteUrl(url?: string | null): string | null {
  const trimmed = (url || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function DpscoContactsPage() {
  const { dpscoContacts, loading } = useData();

  // Active verified contacts from the database
  const activeContacts = useMemo(() => {
    return dpscoContacts.filter((c) => c.active);
  }, [dpscoContacts]);

  // Extract unique provinces from DB preserving standard order
  const provinces = useMemo(() => {
    const fromDb = Array.from(
      new Set(activeContacts.map((c) => c.province).filter(Boolean))
    );
    const ordered = DEFAULT_PROVINCES.filter((p) => fromDb.includes(p));
    fromDb.forEach((p) => {
      if (!ordered.includes(p)) ordered.push(p);
    });
    return ordered;
  }, [activeContacts]);

  const districtCount = new Set(
    activeContacts.map((contact) => contact.district.trim().toLowerCase()).filter(Boolean)
  ).size;
  const [activeProvince, setActiveProvince] = useState('Kigali City');

  // Ensure active province is valid
  const effectiveProvince = provinces.includes(activeProvince)
    ? activeProvince
    : provinces[0] || 'Kigali City';

  // Filter contacts by active province
  const currentDistricts = useMemo(() => {
    return activeContacts.filter(
      (c) => c.province.toLowerCase() === effectiveProvince.toLowerCase()
    );
  }, [activeContacts, effectiveProvince]);

  return (
    <main id="main-content">
      {/* Page Header */}
      <header className="page-header">
        <div className="container">
          <nav aria-label="breadcrumb" data-aos="fade-up">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item">
                <Link href="/">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                DPSCO
              </li>
            </ol>
          </nav>
          <h1 className="page-title mb-2" data-aos="fade-up" data-aos-delay="50">
            DPSCO Members
          </h1>
          <p className="page-subtitle" data-aos="fade-up" data-aos-delay="100">
            District Para-Sports Club Organization across Rwanda. {districtCount} Club members of
            NPC Rwanda.
          </p>
        </div>
      </header>

      {/* Main content */}
      <section className="py-5 bg-light">
        <div className="container">
          {/* Province Selector tabs */}
          <div className="d-flex flex-wrap justify-content-center gap-2 mb-4" data-aos="fade-up">
            {provinces.map((prov) => (
              <button
                key={prov}
                onClick={() => setActiveProvince(prov)}
                className={`btn btn-sm px-4 py-2 rounded-pill fw-bold ${
                  effectiveProvince === prov ? 'btn-primary' : 'btn-light border text-dark'
                }`}
              >
                {prov}
              </button>
            ))}
          </div>

          {/* Districts Contacts list */}
          {loading && activeContacts.length === 0 ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading DPSCO contacts...</span>
              </div>
            </div>
          ) : currentDistricts.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <p>No DPSCO contacts found for {effectiveProvince}.</p>
            </div>
          ) : (
            <div className="row g-4" data-aos="fade-up" data-aos-delay="100">
              {currentDistricts.map((dist) => {
                const presidentName = dist.presidentName?.trim() || dist.coordinator?.trim() || '';
                const presidentPhone = dist.presidentPhone?.trim() || '';
                const presidentEmail = dist.presidentEmail?.trim() || '';

                const sgName = dist.sgName?.trim() || '';
                const sgPhone = dist.sgPhone?.trim() || '';
                const sgEmail = dist.sgEmail?.trim() || '';

                const memberPhone = dist.phone?.trim() || '';
                const memberEmail = dist.email?.trim() || '';
                const websiteHref = normalizeWebsiteUrl(dist.website);

                const hasPresident = Boolean(presidentName || presidentPhone || presidentEmail);
                const hasSg = Boolean(sgName || sgPhone || sgEmail);
                const hasMemberContact = Boolean(memberPhone || memberEmail);

                return (
                  <div key={dist.id} className="col-md-6 col-lg-4">
                    <div
                      className="card h-100 border-0 shadow-sm p-4 d-flex flex-column justify-content-between"
                      style={{ borderRadius: '14px', background: '#fff' }}
                    >
                      <div>
                        {/* Card Header */}
                        <div className="d-flex align-items-center mb-3 pb-3 border-bottom">
                          <div
                            className="d-flex align-items-center justify-content-center text-primary bg-primary-soft me-3 flex-shrink-0"
                            style={{ width: '44px', height: '44px', borderRadius: '10px' }}
                          >
                            <i className="fas fa-map-marker-alt text-lg"></i>
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h2 className="h5 fw-bold mb-0 text-dark">{dist.district}</h2>
                            <span className="text-muted small">
                              DPSCO Member · {dist.province}
                            </span>
                          </div>
                        </div>

                        <div className="d-flex flex-column gap-3">
                          {/* President */}
                          {hasPresident && (
                            <div
                              className="p-3 rounded-3"
                              style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}
                            >
                              <span
                                className="d-block text-uppercase fw-bold text-primary mb-1"
                                style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                              >
                                <i className="fas fa-user-tie me-1"></i> President
                              </span>
                              {presidentName && (
                                <div
                                  className="fw-semibold text-dark small mb-1"
                                  style={{ overflowWrap: 'anywhere' }}
                                >
                                  {presidentName}
                                </div>
                              )}
                              {presidentPhone && (
                                <div className="small text-muted mb-1">
                                  <i className="fas fa-phone me-2 text-muted"></i>
                                  <a
                                    href={`tel:${presidentPhone}`}
                                    className="text-decoration-none text-dark"
                                  >
                                    {presidentPhone}
                                  </a>
                                </div>
                              )}
                              {presidentEmail && (
                                <div
                                  className="small text-muted"
                                  style={{ overflowWrap: 'anywhere' }}
                                >
                                  <i className="fas fa-envelope me-2 text-muted"></i>
                                  <a
                                    href={`mailto:${presidentEmail}`}
                                    className="text-decoration-none"
                                  >
                                    {presidentEmail}
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Secretary General (SG) */}
                          {hasSg && (
                            <div
                              className="p-3 rounded-3"
                              style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}
                            >
                              <span
                                className="d-block text-uppercase fw-bold text-primary mb-1"
                                style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                              >
                                <i className="fas fa-user-shield me-1"></i> Secretary General (SG)
                              </span>
                              {sgName && (
                                <div
                                  className="fw-semibold text-dark small mb-1"
                                  style={{ overflowWrap: 'anywhere' }}
                                >
                                  {sgName}
                                </div>
                              )}
                              {sgPhone && (
                                <div className="small text-muted mb-1">
                                  <i className="fas fa-phone me-2 text-muted"></i>
                                  <a
                                    href={`tel:${sgPhone}`}
                                    className="text-decoration-none text-dark"
                                  >
                                    {sgPhone}
                                  </a>
                                </div>
                              )}
                              {sgEmail && (
                                <div
                                  className="small text-muted"
                                  style={{ overflowWrap: 'anywhere' }}
                                >
                                  <i className="fas fa-envelope me-2 text-muted"></i>
                                  <a href={`mailto:${sgEmail}`} className="text-decoration-none">
                                    {sgEmail}
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Member Office / General Contact */}
                          {hasMemberContact && (
                            <div className="pt-1">
                              <span
                                className="d-block text-uppercase fw-bold text-muted mb-2"
                                style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                              >
                                Member Contact
                              </span>
                              {memberPhone && (
                                <p className="mb-1 text-dark small">
                                  <i className="fas fa-phone text-primary me-2"></i>
                                  <a
                                    href={`tel:${memberPhone}`}
                                    className="text-decoration-none text-dark"
                                  >
                                    {memberPhone}
                                  </a>
                                </p>
                              )}
                              {memberEmail && (
                                <p
                                  className="mb-0 text-dark small"
                                  style={{ overflowWrap: 'anywhere' }}
                                >
                                  <i className="fas fa-envelope text-primary me-2"></i>
                                  <a
                                    href={`mailto:${memberEmail}`}
                                    className="text-decoration-none"
                                  >
                                    {memberEmail}
                                  </a>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Website Link (for members that have one) */}
                      {websiteHref && (
                        <div className="mt-4 pt-3 border-top">
                          <a
                            href={websiteHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-primary w-100 rounded-pill fw-semibold"
                          >
                            Visit Website <i className="fas fa-external-link-alt ms-1 text-xs"></i>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
