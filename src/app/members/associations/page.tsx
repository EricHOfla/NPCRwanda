'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useData } from '@/context/DataContext';
import MemberDirectoryCardContacts from '@/components/members/MemberDirectoryCardContacts';

export default function NpcAssociationsPage() {
  const { npcAssociations, npcClubs, loading } = useData();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const associations = npcAssociations.filter((a) => a.active);
  const clubs = npcClubs.filter((c) => c.active);
  const filteredAssociations = associations.filter(
    (a) =>
      !query ||
      [
        a.name,
        a.acronym,
        a.desc,
        a.presidentName || '',
        a.sgName || '',
        a.email || '',
        a.phone || '',
        ...(a.activities || []),
      ].some((value) => value.toLowerCase().includes(query))
  );
  const filteredClubs = clubs.filter(
    (c) =>
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.location.toLowerCase().includes(query)
  );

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
                Organisations
              </li>
            </ol>
          </nav>
          <h1 className="page-title mb-2" data-aos="fade-up" data-aos-delay="50">
            National Sport Organisations
          </h1>
          <p className="page-subtitle" data-aos="fade-up" data-aos-delay="100">
            Dedicated sports organisations driving athletic excellence and inclusion in Rwanda.
          </p>
        </div>
      </header>

      {/* Main content */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="bg-white border rounded-4 p-3 p-md-4 mb-4 shadow-sm">
            <label htmlFor="member-directory-search" className="form-label fw-semibold mb-2">
              Find an organisation by name, acronym, activity, or location
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0" aria-hidden="true">
                <i className="fas fa-search text-muted"></i>
              </span>
              <input
                id="member-directory-search"
                type="search"
                className="form-control border-start-0 py-2"
                placeholder="Search by name, sport, activity, or location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-describedby="member-directory-count"
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSearch('')}
                >
                  Clear
                </button>
              )}
            </div>
            <p id="member-directory-count" className="small text-muted mt-2 mb-0" aria-live="polite">
              Showing {filteredAssociations.length} of {associations.length} associations and{' '}
              {filteredClubs.length} of {clubs.length} member clubs.
            </p>
          </div>
          {loading && associations.length === 0 ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading associations...</span>
              </div>
            </div>
          ) : filteredAssociations.length === 0 ? (
            <div className="text-center py-5 text-muted mb-4">
              <p>No matching active associations found. Try another search.</p>
            </div>
          ) : (
            <div className="row g-4 mb-5">
              {filteredAssociations.map((assoc, idx) => (
                <div
                  key={assoc.id || idx}
                  className="col-lg-6"
                  data-aos="fade-up"
                  data-aos-delay={idx * 100}
                >
                  <div
                    className="card association-directory-card h-100 border-0 shadow-sm p-3 p-sm-4 d-flex flex-column"
                    style={{ borderRadius: '16px', background: '#fff' }}
                  >
                    <div className="d-flex align-items-center mb-3">
                      <div
                        className="d-flex align-items-center justify-content-center text-white me-3 flex-shrink-0"
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '10px',
                          background:
                            'linear-gradient(135deg, var(--dark-blue) 0%, var(--primary-blue) 100%)',
                        }}
                      >
                        <i className={`fas ${assoc.icon || 'fa-users'} fa-lg`}></i>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h2 className="h5 fw-bold mb-0 text-dark">{assoc.name}</h2>
                        <span className="badge bg-primary-soft text-primary mt-1">
                          {assoc.acronym}
                        </span>
                      </div>
                    </div>

                    <p className="text-muted small mb-3" style={{ lineHeight: 1.55 }}>
                      {assoc.desc}
                    </p>

                    {assoc.activities && assoc.activities.length > 0 && (
                      <div className="mb-3">
                        <div className="d-flex flex-wrap gap-1">
                          {assoc.activities.map((act, i) => (
                            <span
                              key={i}
                              className="badge bg-light text-secondary border fw-normal"
                              style={{ fontSize: '0.73rem' }}
                            >
                              <i className="fas fa-check-circle text-success me-1" />
                              {act}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <MemberDirectoryCardContacts
                      president={{
                        name: assoc.presidentName,
                        phone: assoc.presidentPhone,
                        email: assoc.presidentEmail,
                      }}
                      sg={{
                        name: assoc.sgName,
                        phone: assoc.sgPhone,
                        email: assoc.sgEmail,
                      }}
                      memberPhone={assoc.phone}
                      memberEmail={assoc.email}
                      website={assoc.website}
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
