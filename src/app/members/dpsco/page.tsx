'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useData } from '@/context/DataContext';
import MemberDirectoryCardContacts from '@/components/members/MemberDirectoryCardContacts';

const DEFAULT_PROVINCES = [
  'Kigali City',
  'Northern Province',
  'Southern Province',
  'Eastern Province',
  'Western Province',
];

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
              {currentDistricts.map((dist) => (
                <div key={dist.id} className="col-lg-6">
                  <div
                    className="card h-100 border-0 shadow-sm p-3 p-sm-4 d-flex flex-column"
                    style={{ borderRadius: '14px', background: '#fff' }}
                  >
                    {/* Card Header */}
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                      <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                        <div
                          className="d-flex align-items-center justify-content-center text-white flex-shrink-0"
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '10px',
                            background:
                              'linear-gradient(135deg, var(--dark-blue) 0%, var(--primary-blue) 100%)',
                          }}
                        >
                          <i className="fas fa-map-marker-alt" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <h2 className="h5 fw-bold mb-0 text-dark text-truncate">
                            {dist.district}
                          </h2>
                          <span className="text-muted small">{dist.province}</span>
                        </div>
                      </div>
                      <span className="badge bg-primary-soft text-primary rounded-pill flex-shrink-0">
                        DPSCO
                      </span>
                    </div>

                    <MemberDirectoryCardContacts
                      president={{
                        name: dist.presidentName || dist.coordinator,
                        phone: dist.presidentPhone,
                        email: dist.presidentEmail,
                      }}
                      sg={{
                        name: dist.sgName,
                        phone: dist.sgPhone,
                        email: dist.sgEmail,
                      }}
                      memberPhone={dist.phone}
                      memberEmail={dist.email}
                      website={dist.website}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
