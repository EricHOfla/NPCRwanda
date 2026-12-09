'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';

export default function GovernancePage() {
  const { t } = useTranslation();
  const { siteContent } = useData();
  const content = (key: string, fallback: string) => siteContent[`governance.${key}`] || fallback;

  const governancePrinciples = [
    {
      icon: 'fa-scale-balanced',
      title: content('accountabilityTitle', 'Accountability'),
      description: content('accountabilityDesc', 'Leadership and management are responsible for decisions, resources, and the results delivered to athletes and members.'),
    },
    {
      icon: 'fa-eye',
      title: content('transparencyTitle', 'Transparency'),
      description: content('transparencyDesc', 'We aim to make our governance approach, responsibilities, and institutional direction clear to our stakeholders.'),
    },
    {
      icon: 'fa-handshake-angle',
      title: content('integrityTitle', 'Integrity'),
      description: content('integrityDesc', 'We promote ethical conduct, fairness, and respect throughout the Paralympic movement in Rwanda.'),
    },
    {
      icon: 'fa-people-group',
      title: content('representationTitle', 'Representation'),
      description: content('representationDesc', 'Athletes, members, and disability groups should have a meaningful voice in the decisions that affect them.'),
    },
  ];
  
  const levelTwoOrgans = [
    {
      key: 'conflict',
      title: 'Conflict Resolution Committee',
      description: content('conflictDesc', 'Independent body safeguarding ethical integrity, mediation, and fair resolution of disputes.'),
      icon: 'fa-shield-halved',
      variant: 'conflict',
    },
    {
      key: 'executive',
      title: 'Executive Committee',
      description: content('boardDesc', 'Provides strategic oversight, governance direction, and accountability for the committee.'),
      icon: 'fa-landmark',
      variant: 'executive',
    },
    {
      key: 'audit',
      title: 'Audit Committee',
      description: content('auditDesc', 'Independent statutory organ ensuring transparent financial oversight, internal controls, and compliance.'),
      icon: 'fa-scale-balanced',
      variant: 'audit',
    },
  ];

  return (
    <main id="main-content" style={{ background: '#F7F9FC', minHeight: '100vh' }}>
      <header className="page-header">
        <div className="container">
          <nav aria-label="breadcrumb" className="mb-3">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link href="/">{t('nav.home') || 'Home'}</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                {t('phrase.Governance') || 'Governance'}
              </li>
            </ol>
          </nav>
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <div className="mb-3">
                <span
                  className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2"
                  style={{
                    background: '#FFFFFF',
                    color: '#082B55',
                    border: '1px solid #BFDBFE',
                    boxShadow: '0 2px 8px rgba(15, 35, 65, 0.06)',
                    fontSize: '.76rem',
                    fontWeight: 800,
                    letterSpacing: '.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  <i className="fas fa-landmark text-primary" aria-hidden="true" />
                  <span>{content('pageEyebrow', 'Governance & institutional leadership')}</span>
                </span>
              </div>
              <h1 className="page-title mb-3">{t('phrase.Governance & Transparency') || 'Governance & Transparency'}</h1>
              <p className="page-subtitle" style={{ maxWidth: '720px' }}>
                {content('pageIntro', 'NPC Rwanda is committed to responsible leadership, clear accountability, and inclusive decision-making in the development of Paralympic sport.')}
              </p>
            </div>
            <div className="col-lg-4">
              <div
                className="rounded-4 p-4"
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderTop: '4px solid #0B5793',
                  boxShadow: '0 10px 26px rgba(15, 35, 65, 0.08)',
                }}
              >
                <div className="d-flex align-items-center gap-3 mb-2">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                    style={{ width: 42, height: 42, background: '#FEF3C7', color: '#B45309' }}
                  >
                    <i className="fas fa-shield-halved fa-lg" aria-hidden="true" />
                  </span>
                  <div className="fw-bold" style={{ color: '#0F172A', fontSize: '1.05rem' }}>
                    Good governance
                  </div>
                </div>
                <p className="small mb-0" style={{ color: '#475569', lineHeight: 1.65 }}>
                  Strong institutions help protect the interests of athletes, members, partners, and the wider community.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="container py-5" aria-labelledby="governance-approach">
        <div className="row g-4 align-items-end mb-4">
          <div className="col-lg-8">
            <span className="text-uppercase fw-bold small text-primary" style={{ letterSpacing: '.1em' }}>{content('commitmentEyebrow', 'Our commitment')}</span>
            <h2 id="governance-approach" className="fw-bold text-dark mt-2 mb-3">{t('phrase.How We Are Managed') || 'How We Are Managed'}</h2>
            <p className="text-muted mb-0" style={{ maxWidth: '850px', lineHeight: 1.8 }}>
              {content('approachIntro', 'NPC Rwanda operates under governance standards aligned with the International Paralympic Committee. We work to ensure that our strategic direction, leadership responsibilities, and institutional decisions support fair and inclusive sport.')}
            </p>
          </div>
          <div className="col-lg-4 text-lg-end">
            <Link href="/resources" className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold">
              <i className="fas fa-folder-open me-2" />View official publications
            </Link>
          </div>
        </div>

        <div className="row g-3 mb-5">
          {governancePrinciples.map((principle) => (
            <div className="col-sm-6 col-xl-3" key={principle.title}>
              <article className="h-100 bg-white border rounded-4 p-4 shadow-sm">
                <div className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3" style={{ width: 48, height: 48, background: '#EAF2FB', color: '#0B5793' }}>
                  <i className={`fas ${principle.icon} fa-lg`} aria-hidden="true" />
                </div>
                <h3 className="h5 fw-bold text-dark mb-2">{principle.title}</h3>
                <p className="small text-muted mb-0" style={{ lineHeight: 1.7 }}>{principle.description}</p>
              </article>
            </div>
          ))}
        </div>

        <div className="row g-4">
          <div className="col-12">
            <section className="bg-white border rounded-4 p-4 p-md-5 shadow-sm" aria-labelledby="governance-structure">
              <div className="text-center mx-auto mb-5" style={{ maxWidth: '680px' }}>
                <span className="text-uppercase fw-bold small text-primary" style={{ letterSpacing: '.1em' }}>{content('frameworkEyebrow', 'Institutional framework')}</span>
                <h2 id="governance-structure" className="h2 fw-bold text-dark mt-2 mb-2">{t('phrase.Our Structure') || 'Our Structure'}</h2>
                <p className="text-muted mb-0">{content('frameworkIntro', 'The committee works through member representation, strategic oversight, and operational coordination.')}</p>
              </div>

              <div className="gov-organogram">
                {/* LEVEL 01: General Assembly */}
                <div className="gov-org-tier gov-org-tier--top">
                  <article className="gov-org-node gov-org-node--l1">
                    <div className="gov-org-node__icon">
                      <i className="fas fa-users" aria-hidden="true" />
                    </div>
                    <div className="gov-org-node__body">
                      <span className="gov-org-badge gov-org-badge--l1">LEVEL 01</span>
                      <h3 className="gov-org-node__title">{t('phrase.General Assembly') || 'General Assembly'}</h3>
                      <p className="gov-org-node__desc">
                        {content('generalAssemblyDesc', 'The supreme member body that provides the institutional mandate and considers major decisions.')}
                      </p>
                    </div>
                  </article>
                </div>

                {/* Connector: Level 01 -> Level 02 */}
                <div className="gov-org-branch" aria-hidden="true">
                  <span className="gov-org-branch__stem" />
                  <div className="gov-org-branch__drops">
                    <span className="gov-org-branch__drop" />
                    <span className="gov-org-branch__drop" />
                    <span className="gov-org-branch__drop" />
                  </div>
                </div>

                {/* LEVEL 02: Conflict Resolution Committee, Executive Committee, Audit Committee */}
                <div className="gov-org-l2-grid">
                  {levelTwoOrgans.map((organ) => (
                    <article key={organ.key} className={`gov-org-node gov-org-node--l2 gov-org-node--${organ.variant}`}>
                      <div className="gov-org-node__top">
                        <div className="gov-org-node__icon">
                          <i className={`fas ${organ.icon}`} aria-hidden="true" />
                        </div>
                        <span className="gov-org-badge gov-org-badge--l2">LEVEL 02</span>
                      </div>
                      <h3 className="gov-org-node__title">{t(`phrase.${organ.title}`) || organ.title}</h3>
                      <p className="gov-org-node__desc">{organ.description}</p>
                    </article>
                  ))}
                </div>

                {/* Connector: Level 02 (Executive Committee) -> Level 03 */}
                <div className="gov-org-down" aria-hidden="true">
                  <span className="gov-org-down__line" />
                  <span className="gov-org-down__arrow">
                    <i className="fas fa-chevron-down" />
                  </span>
                </div>

                {/* LEVEL 03: Executive Secretary */}
                <div className="gov-org-tier gov-org-tier--bottom">
                  <article className="gov-org-node gov-org-node--l3">
                    <div className="gov-org-node__icon">
                      <i className="fas fa-user-tie" aria-hidden="true" />
                    </div>
                    <div className="gov-org-node__body">
                      <span className="gov-org-badge gov-org-badge--l3">LEVEL 03</span>
                      <h3 className="gov-org-node__title">{t('phrase.Executive Secretary') || 'Executive Secretary'}</h3>
                      <p className="gov-org-node__desc">
                        {content('secretariatDesc', 'Coordinates daily operations and implements approved plans, programmes, and decisions.')}
                      </p>
                    </div>
                  </article>
                </div>
              </div>
            </section>
          </div>

          <div className="col-md-6">
            <div className="bg-white border rounded-4 p-4 shadow-sm h-100">
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="fas fa-people-arrows-left-right text-primary fa-lg" />
                <h2 className="h5 fw-bold mb-0">{content('inclusiveTitle', 'Inclusive leadership')}</h2>
              </div>
              <p className="small text-muted mb-0" style={{ lineHeight: 1.75 }}>
                {content('inclusiveDesc', 'Governance should reflect the diversity of the Paralympic movement and support meaningful participation by athletes and people with disabilities.')}
              </p>
            </div>
          </div>

          <div className="col-md-6">
            <div className="rounded-4 p-4 text-white h-100 d-flex flex-column justify-content-between" style={{ background: 'linear-gradient(145deg, #087B78, #075B68)' }}>
              <div>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <i className="fas fa-comments fa-lg" />
                  <h2 className="h5 fw-bold text-white mb-0">{t('phrase.Need Information?') || 'Need Information?'}</h2>
                </div>
                <p className="small mb-4" style={{ color: 'rgba(255,255,255,.86)', lineHeight: 1.75 }}>
                  {content('contactDesc', 'For governance questions, institutional enquiries, or requests for official records, please contact the NPC Rwanda secretariat.')}
                </p>
              </div>
              <div>
                <Link href="/contact" className="btn btn-light rounded-pill px-4 fw-bold">
                  <i className="fas fa-envelope me-2" />{t('phrase.Contact Secretariat') || 'Contact Secretariat'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
