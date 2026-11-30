'use client';

import React, { useMemo, useState, useEffect } from 'react';
import type {
  ContactMessage,
  JobApplication,
  VolunteerApplication,
} from '@/context/DataContext';
import { formatSubmissionDate } from './SubmissionDetailModal';

function makePreview(text?: string | null, fallback = '—'): string {
  if (!text) return fallback;
  const normalized = text.replace(/\s+/g, ' ').trim();
  return normalized || fallback;
}

function formatShortDate(rawDate?: string | null, fallbackDate?: string | null): string {
  const value = (rawDate || fallbackDate || '').trim();
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getJobStatusBadgeClass(status?: string): string {
  switch (status) {
    case 'Shortlisted':
      return 'bg-success text-white';
    case 'Rejected':
      return 'bg-danger text-white';
    case 'Reviewed':
      return 'bg-info text-white';
    default:
      return 'bg-warning text-dark';
  }
}

interface SearchToolbarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  totalCount: number;
  filteredCount: number;
  unreadCount: number;
  itemLabel: string;
}

function SearchToolbar({
  value,
  onChange,
  placeholder,
  totalCount,
  filteredCount,
  unreadCount,
  itemLabel,
}: SearchToolbarProps) {
  return (
    <div className="p-3 bg-light border-bottom d-flex flex-column flex-md-row justify-content-between align-items-stretch align-items-md-center gap-2">
      <div className="d-flex align-items-center gap-2 flex-grow-1" style={{ maxWidth: '400px' }}>
        <div className="position-relative flex-grow-1">
          <i
            className="fas fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
            style={{ fontSize: '0.82rem', pointerEvents: 'none' }}
          />
          <input
            type="text"
            placeholder={placeholder}
            className="form-control form-control-sm ps-5"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={placeholder}
          />
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="btn btn-sm btn-outline-secondary py-1 px-2 flex-shrink-0"
            title="Clear search"
            aria-label="Clear search"
          >
            <i className="fas fa-times" />
          </button>
        )}
      </div>

      <div className="small text-muted d-flex align-items-center gap-2 flex-wrap">
        <span>
          {value ? (
            <>
              Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong> {itemLabel}
            </>
          ) : (
            <>
              Total {itemLabel}: <strong>{totalCount}</strong>
            </>
          )}
        </span>
        <span className="text-muted">·</span>
        <span className={unreadCount > 0 ? 'text-primary fw-semibold' : ''}>
          {unreadCount} unread
        </span>
      </div>
    </div>
  );
}

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationBarProps) {
  const totalPagesCount = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const maxPagesToShow = 5;
  const pages: (number | '...')[] = [];
  if (totalPagesCount <= maxPagesToShow) {
    for (let i = 1; i <= totalPagesCount; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPagesCount - 1, currentPage + 1);
      i++
    ) {
      if (!pages.includes(i)) pages.push(i);
    }
    if (currentPage < totalPagesCount - 2) pages.push('...');
    pages.push(totalPagesCount);
  }

  return (
    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-3 border-top bg-white">
      <span className="small text-muted">
        Page <strong>{currentPage}</strong> of <strong>{totalPagesCount}</strong>
      </span>
      <nav aria-label="Submissions pagination">
        <ul className="pagination pagination-sm mb-0 gap-1">
          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              aria-label="First page"
            >
              <i className="fas fa-chevron-left" />
            </button>
          </li>
          {pages.map((page, idx) => (
            <li
              key={`${page}-${idx}`}
              className={`page-item ${page === '...' ? 'disabled' : ''} ${
                page === currentPage ? 'active' : ''
              }`}
            >
              {page === '...' ? (
                <span className="page-link">...</span>
              ) : (
                <button
                  type="button"
                  className="page-link"
                  onClick={() => onPageChange(page)}
                  disabled={page === currentPage}
                >
                  {page}
                </button>
              )}
            </li>
          ))}
          <li className={`page-item ${currentPage === totalPagesCount ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(totalPagesCount)}
              disabled={currentPage === totalPagesCount}
              aria-label="Last page"
            >
              <i className="fas fa-chevron-right" />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}

const singleLineTruncateStyle: React.CSSProperties = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  minWidth: 0,
  maxWidth: '100%',
};

const twoLineClampStyle: React.CSSProperties = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  lineHeight: 1.45,
};

/* ──────────────────────────────────────────────────────────────
   1. MESSAGES LIST / TABLE
   ────────────────────────────────────────────────────────────── */
interface MessagesListProps {
  contacts: ContactMessage[];
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onView: (item: ContactMessage) => void;
  onDelete: (item: ContactMessage) => Promise<void>;
  canDeleteInbox: boolean;
  deletingIds: string[];
}

export function MessagesSubmissionsView({
  contacts,
  currentPage,
  pageSize,
  onPageChange,
  onView,
  onDelete,
  canDeleteInbox,
  deletingIds,
}: MessagesListProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.subject || '').toLowerCase().includes(q) ||
        (c.message || '').toLowerCase().includes(q)
    );
  }, [contacts, search]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > maxPage) onPageChange(1);
  }, [filtered.length, pageSize, currentPage, onPageChange]);

  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="custom-card p-0 overflow-hidden" style={{ width: '100%', minWidth: 0 }}>
      <SearchToolbar
        value={search}
        onChange={(v) => {
          setSearch(v);
          onPageChange(1);
        }}
        placeholder="Search messages by sender, email, subject, or content..."
        totalCount={contacts.length}
        filteredCount={filtered.length}
        unreadCount={contacts.filter((c) => !c.read).length}
        itemLabel="messages"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-5 px-3 text-muted">
          <i className="fas fa-inbox fa-3x mb-3 text-secondary opacity-50 d-block" />
          <p className="fw-semibold mb-1 text-dark">
            {search ? 'No matching messages found' : 'No messages have been received yet'}
          </p>
          <p className="small mb-0">
            {search
              ? 'Try adjusting your search keywords or clear the filter.'
              : 'Incoming contact form messages will appear here.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div
            className="d-none d-md-block table-responsive mb-0 border-0 rounded-0 shadow-none"
            style={{ overflowX: 'auto' }}
          >
            <table
              className="table table-hover mb-0 align-middle"
              style={{ width: '100%', minWidth: '680px', tableLayout: 'fixed' }}
            >
              <colgroup>
                <col style={{ width: '24%' }} />
                <col style={{ width: '36%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '17%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject &amp; Preview</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((c) => {
                  const isDeleting = deletingIds.includes(c.id);
                  const createdAt = (c as { createdAt?: string }).createdAt;
                  return (
                    <tr
                      key={c.id}
                      style={{
                        backgroundColor: !c.read ? '#F8FAFF' : undefined,
                      }}
                    >
                      <td style={{ minWidth: 0 }}>
                        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                          {!c.read && (
                            <span
                              className="rounded-circle bg-primary flex-shrink-0"
                              style={{ width: '8px', height: '8px' }}
                              title="Unread"
                            />
                          )}
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              className={`small text-dark ${!c.read ? 'fw-bold' : 'fw-semibold'}`}
                              style={singleLineTruncateStyle}
                              title={c.name}
                            >
                              {c.name || 'Anonymous'}
                            </div>
                            <div
                              className="text-muted"
                              style={{ fontSize: '0.75rem', ...singleLineTruncateStyle }}
                              title={c.email}
                            >
                              {c.email || 'No email'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ minWidth: 0 }}>
                        <div
                          className={`small text-dark ${!c.read ? 'fw-bold' : 'fw-medium'}`}
                          style={singleLineTruncateStyle}
                          title={c.subject}
                        >
                          {c.subject?.trim() || 'General Inquiry'}
                        </div>
                        <div
                          className="text-muted"
                          style={{ fontSize: '0.76rem', ...singleLineTruncateStyle }}
                        >
                          {makePreview(c.message, 'No message body')}
                        </div>
                      </td>

                      <td className="small text-muted" style={{ whiteSpace: 'nowrap' }}>
                        <span title={formatSubmissionDate(createdAt, c.date)}>
                          {formatShortDate(createdAt, c.date)}
                        </span>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          className={`badge rounded-pill ${
                            c.read ? 'bg-light text-secondary border' : 'bg-primary text-white'
                          }`}
                        >
                          {c.read ? 'Read' : 'Unread'}
                        </span>
                      </td>

                      <td className="text-end" style={{ whiteSpace: 'nowrap' }}>
                        <div className="d-inline-flex gap-1 align-items-center">
                          <button
                            type="button"
                            onClick={() => onView(c)}
                            className="btn btn-sm btn-outline-primary py-1 px-2 d-inline-flex align-items-center gap-1"
                            title="View Message"
                          >
                            <i className="fas fa-eye" />
                            <span style={{ fontSize: '0.75rem' }}>View</span>
                          </button>
                          {canDeleteInbox && (
                            <button
                              type="button"
                              onClick={() => onDelete(c)}
                              disabled={isDeleting}
                              className="btn btn-sm btn-outline-danger py-1 px-2"
                              title="Delete message"
                            >
                              <i className={`fas ${isDeleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="d-md-none d-flex flex-column divide-y">
            {paged.map((c) => {
              const isDeleting = deletingIds.includes(c.id);
              const createdAt = (c as { createdAt?: string }).createdAt;
              return (
                <div
                  key={c.id}
                  className="p-3 border-bottom"
                  style={{
                    backgroundColor: !c.read ? '#F8FAFF' : '#FFFFFF',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="d-flex align-items-center gap-2">
                        {!c.read && (
                          <span
                            className="rounded-circle bg-primary flex-shrink-0"
                            style={{ width: '8px', height: '8px' }}
                          />
                        )}
                        <span
                          className={`small text-dark ${!c.read ? 'fw-bold' : 'fw-semibold'}`}
                          style={singleLineTruncateStyle}
                        >
                          {c.name || 'Anonymous'}
                        </span>
                      </div>
                      <div
                        className="text-muted"
                        style={{ fontSize: '0.76rem', ...singleLineTruncateStyle }}
                      >
                        {c.email || 'No email'}
                      </div>
                    </div>
                    <span
                      className={`badge rounded-pill flex-shrink-0 ${
                        c.read ? 'bg-light text-secondary border' : 'bg-primary text-white'
                      }`}
                    >
                      {c.read ? 'Read' : 'Unread'}
                    </span>
                  </div>

                  <div
                    className="small fw-semibold text-dark mt-2"
                    style={singleLineTruncateStyle}
                  >
                    {c.subject?.trim() || 'General Inquiry'}
                  </div>
                  <p className="small text-muted mb-2 mt-1" style={twoLineClampStyle}>
                    {makePreview(c.message, 'No message body')}
                  </p>

                  <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top">
                    <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                      {formatShortDate(createdAt, c.date)}
                    </span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() => onView(c)}
                        className="btn btn-sm btn-outline-primary py-1 px-2"
                      >
                        <i className="fas fa-eye me-1" /> View Message
                      </button>
                      {canDeleteInbox && (
                        <button
                          type="button"
                          onClick={() => onDelete(c)}
                          disabled={isDeleting}
                          className="btn btn-sm btn-outline-danger py-1 px-2"
                          aria-label="Delete message"
                        >
                          <i className={`fas ${isDeleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   2. JOB APPLICATIONS LIST / TABLE
   ────────────────────────────────────────────────────────────── */
interface JobApplicationsListProps {
  applications: JobApplication[];
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onView: (item: JobApplication) => void;
  onDelete: (item: JobApplication) => Promise<void>;
  canDeleteInbox: boolean;
  deletingIds: string[];
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export function JobApplicationsSubmissionsView({
  applications,
  currentPage,
  pageSize,
  onPageChange,
  onView,
  onDelete,
  canDeleteInbox,
  deletingIds,
  searchQuery,
  onSearchChange,
}: JobApplicationsListProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const search = searchQuery !== undefined ? searchQuery : internalSearch;
  const setSearch = onSearchChange || setInternalSearch;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (a) =>
        (a.fullName || '').toLowerCase().includes(q) ||
        (a.email || '').toLowerCase().includes(q) ||
        (a.careerTitle || '').toLowerCase().includes(q) ||
        (a.status || '').toLowerCase().includes(q) ||
        (a.coverLetter || '').toLowerCase().includes(q)
    );
  }, [applications, search]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > maxPage) onPageChange(1);
  }, [filtered.length, pageSize, currentPage, onPageChange]);

  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="custom-card p-0 overflow-hidden" style={{ width: '100%', minWidth: 0 }}>
      <SearchToolbar
        value={search}
        onChange={(v) => {
          setSearch(v);
          onPageChange(1);
        }}
        placeholder="Search applicants by name, email, role, or status..."
        totalCount={applications.length}
        filteredCount={filtered.length}
        unreadCount={applications.filter((a) => !a.read).length}
        itemLabel="applications"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-5 px-3 text-muted">
          <i className="fas fa-id-card-clip fa-3x mb-3 text-secondary opacity-50 d-block" />
          <p className="fw-semibold mb-1 text-dark">
            {search ? 'No matching job applications found' : 'No job applications submitted yet'}
          </p>
          <p className="small mb-0">
            {search
              ? 'Try adjusting your search keywords or clear the filter.'
              : 'Candidates applying via Careers will appear here.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div
            className="d-none d-md-block table-responsive mb-0 border-0 rounded-0 shadow-none"
            style={{ overflowX: 'auto' }}
          >
            <table
              className="table table-hover mb-0 align-middle"
              style={{ width: '100%', minWidth: '760px', tableLayout: 'fixed' }}
            >
              <colgroup>
                <col style={{ width: '23%' }} />
                <col style={{ width: '27%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '11%' }} />
                <col style={{ width: '11%' }} />
                <col style={{ width: '16%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Position &amp; Cover Letter</th>
                  <th>Resume</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((a) => {
                  const isDeleting = deletingIds.includes(a.id);
                  return (
                    <tr
                      key={a.id}
                      style={{
                        backgroundColor: !a.read ? '#F8FAFF' : undefined,
                      }}
                    >
                      <td style={{ minWidth: 0 }}>
                        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                          {!a.read && (
                            <span
                              className="rounded-circle bg-primary flex-shrink-0"
                              style={{ width: '8px', height: '8px' }}
                              title="Unread"
                            />
                          )}
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              className={`small text-dark ${!a.read ? 'fw-bold' : 'fw-semibold'}`}
                              style={singleLineTruncateStyle}
                              title={a.fullName}
                            >
                              {a.fullName || 'Unnamed Applicant'}
                            </div>
                            <div
                              className="text-muted"
                              style={{ fontSize: '0.75rem', ...singleLineTruncateStyle }}
                              title={a.email}
                            >
                              {a.email || 'No email'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ minWidth: 0 }}>
                        <div
                          className="small fw-semibold text-primary"
                          style={singleLineTruncateStyle}
                          title={a.careerTitle}
                        >
                          {a.careerTitle || 'General Vacancy'}
                        </div>
                        <div
                          className="text-muted"
                          style={{ fontSize: '0.76rem', ...singleLineTruncateStyle }}
                        >
                          {makePreview(a.coverLetter, 'No cover letter')}
                        </div>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        {a.resumeUrl ? (
                          <a
                            href={a.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-xs btn-outline-secondary py-1 px-2 d-inline-flex align-items-center gap-1"
                            download
                            title="Download CV"
                          >
                            <i className="fas fa-file-arrow-down text-primary" />
                            <span style={{ fontSize: '0.74rem' }}>CV</span>
                          </a>
                        ) : (
                          <span className="text-muted small fst-italic">None</span>
                        )}
                      </td>

                      <td className="small text-muted" style={{ whiteSpace: 'nowrap' }}>
                        <span title={formatSubmissionDate(a.createdAt)}>
                          {formatShortDate(a.createdAt)}
                        </span>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`badge rounded-pill ${getJobStatusBadgeClass(a.status)}`}>
                          {a.status || 'Pending'}
                        </span>
                      </td>

                      <td className="text-end" style={{ whiteSpace: 'nowrap' }}>
                        <div className="d-inline-flex gap-1 align-items-center">
                          <button
                            type="button"
                            onClick={() => onView(a)}
                            className="btn btn-sm btn-outline-primary py-1 px-2 d-inline-flex align-items-center gap-1"
                            title="View Application"
                          >
                            <i className="fas fa-eye" />
                            <span style={{ fontSize: '0.75rem' }}>View</span>
                          </button>
                          {canDeleteInbox && (
                            <button
                              type="button"
                              onClick={() => onDelete(a)}
                              disabled={isDeleting}
                              className="btn btn-sm btn-outline-danger py-1 px-2"
                              title="Delete application"
                            >
                              <i className={`fas ${isDeleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="d-md-none d-flex flex-column">
            {paged.map((a) => {
              const isDeleting = deletingIds.includes(a.id);
              return (
                <div
                  key={a.id}
                  className="p-3 border-bottom"
                  style={{
                    backgroundColor: !a.read ? '#F8FAFF' : '#FFFFFF',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="d-flex align-items-center gap-2">
                        {!a.read && (
                          <span
                            className="rounded-circle bg-primary flex-shrink-0"
                            style={{ width: '8px', height: '8px' }}
                          />
                        )}
                        <span
                          className={`small text-dark ${!a.read ? 'fw-bold' : 'fw-semibold'}`}
                          style={singleLineTruncateStyle}
                        >
                          {a.fullName || 'Unnamed Applicant'}
                        </span>
                      </div>
                      <div
                        className="text-muted"
                        style={{ fontSize: '0.76rem', ...singleLineTruncateStyle }}
                      >
                        {a.email || 'No email'}
                      </div>
                    </div>
                    <span
                      className={`badge rounded-pill flex-shrink-0 ${getJobStatusBadgeClass(
                        a.status
                      )}`}
                    >
                      {a.status || 'Pending'}
                    </span>
                  </div>

                  <div
                    className="small fw-semibold text-primary mt-2"
                    style={singleLineTruncateStyle}
                  >
                    {a.careerTitle || 'General Vacancy'}
                  </div>
                  <p className="small text-muted mb-2 mt-1" style={twoLineClampStyle}>
                    {makePreview(a.coverLetter, 'No cover letter provided')}
                  </p>

                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top">
                    <div className="d-flex align-items-center gap-2">
                      <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                        {formatShortDate(a.createdAt)}
                      </span>
                      {a.resumeUrl && (
                        <a
                          href={a.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="badge bg-light text-primary border text-decoration-none"
                          download
                        >
                          <i className="fas fa-file-arrow-down me-1" /> CV
                        </a>
                      )}
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() => onView(a)}
                        className="btn btn-sm btn-outline-primary py-1 px-2"
                      >
                        <i className="fas fa-eye me-1" /> View Application
                      </button>
                      {canDeleteInbox && (
                        <button
                          type="button"
                          onClick={() => onDelete(a)}
                          disabled={isDeleting}
                          className="btn btn-sm btn-outline-danger py-1 px-2"
                          aria-label="Delete application"
                        >
                          <i className={`fas ${isDeleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   3. VOLUNTEER APPLICATIONS LIST / TABLE
   ────────────────────────────────────────────────────────────── */
interface VolunteersListProps {
  volunteers: VolunteerApplication[];
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onView: (item: VolunteerApplication) => void;
  onDelete: (item: VolunteerApplication) => Promise<void>;
  canDeleteInbox: boolean;
  deletingIds: string[];
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export function VolunteersSubmissionsView({
  volunteers,
  currentPage,
  pageSize,
  onPageChange,
  onView,
  onDelete,
  canDeleteInbox,
  deletingIds,
  searchQuery,
  onSearchChange,
}: VolunteersListProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const search = searchQuery !== undefined ? searchQuery : internalSearch;
  const setSearch = onSearchChange || setInternalSearch;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return volunteers;
    return volunteers.filter(
      (v) =>
        (v.name || '').toLowerCase().includes(q) ||
        (v.email || '').toLowerCase().includes(q) ||
        (v.interest || '').toLowerCase().includes(q) ||
        (v.skills || '').toLowerCase().includes(q) ||
        (v.details || '').toLowerCase().includes(q)
    );
  }, [volunteers, search]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > maxPage) onPageChange(1);
  }, [filtered.length, pageSize, currentPage, onPageChange]);

  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="custom-card p-0 overflow-hidden" style={{ width: '100%', minWidth: 0 }}>
      <SearchToolbar
        value={search}
        onChange={(v) => {
          setSearch(v);
          onPageChange(1);
        }}
        placeholder="Search volunteers by name, email, interest, or skills..."
        totalCount={volunteers.length}
        filteredCount={filtered.length}
        unreadCount={volunteers.filter((v) => !v.read).length}
        itemLabel="applications"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-5 px-3 text-muted">
          <i className="fas fa-users-slash fa-3x mb-3 text-secondary opacity-50 d-block" />
          <p className="fw-semibold mb-1 text-dark">
            {search
              ? 'No matching volunteer applications found'
              : 'No volunteer applications have been received yet'}
          </p>
          <p className="small mb-0">
            {search
              ? 'Try adjusting your search keywords or clear the filter.'
              : 'Applications submitted on the Volunteer page will appear here.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div
            className="d-none d-md-block table-responsive mb-0 border-0 rounded-0 shadow-none"
            style={{ overflowX: 'auto' }}
          >
            <table
              className="table table-hover mb-0 align-middle"
              style={{ width: '100%', minWidth: '700px', tableLayout: 'fixed' }}
            >
              <colgroup>
                <col style={{ width: '24%' }} />
                <col style={{ width: '36%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '17%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Interest &amp; Summary</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((v) => {
                  const isDeleting = deletingIds.includes(v.id);
                  const createdAt = (v as { createdAt?: string }).createdAt;
                  const summaryPreview = makePreview(
                    v.details || v.skills,
                    'No additional details'
                  );
                  return (
                    <tr
                      key={v.id}
                      style={{
                        backgroundColor: !v.read ? '#F8FAFF' : undefined,
                      }}
                    >
                      <td style={{ minWidth: 0 }}>
                        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                          {!v.read && (
                            <span
                              className="rounded-circle bg-primary flex-shrink-0"
                              style={{ width: '8px', height: '8px' }}
                              title="Unread"
                            />
                          )}
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              className={`small text-dark ${!v.read ? 'fw-bold' : 'fw-semibold'}`}
                              style={singleLineTruncateStyle}
                              title={v.name}
                            >
                              {v.name || 'Unnamed Applicant'}
                            </div>
                            <div
                              className="text-muted"
                              style={{ fontSize: '0.75rem', ...singleLineTruncateStyle }}
                              title={v.email}
                            >
                              {v.email || 'No email'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ minWidth: 0 }}>
                        <div
                          className="small fw-semibold text-primary"
                          style={singleLineTruncateStyle}
                          title={v.interest}
                        >
                          {v.interest?.trim() || 'General Volunteering'}
                        </div>
                        <div
                          className="text-muted"
                          style={{ fontSize: '0.76rem', ...singleLineTruncateStyle }}
                        >
                          {summaryPreview}
                        </div>
                      </td>

                      <td className="small text-muted" style={{ whiteSpace: 'nowrap' }}>
                        <span title={formatSubmissionDate(createdAt)}>
                          {formatShortDate(createdAt)}
                        </span>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          className={`badge rounded-pill ${
                            v.read ? 'bg-light text-secondary border' : 'bg-primary text-white'
                          }`}
                        >
                          {v.read ? 'Read' : 'Unread'}
                        </span>
                      </td>

                      <td className="text-end" style={{ whiteSpace: 'nowrap' }}>
                        <div className="d-inline-flex gap-1 align-items-center">
                          <button
                            type="button"
                            onClick={() => onView(v)}
                            className="btn btn-sm btn-outline-primary py-1 px-2 d-inline-flex align-items-center gap-1"
                            title="View Application"
                          >
                            <i className="fas fa-eye" />
                            <span style={{ fontSize: '0.75rem' }}>View</span>
                          </button>
                          {canDeleteInbox && (
                            <button
                              type="button"
                              onClick={() => onDelete(v)}
                              disabled={isDeleting}
                              className="btn btn-sm btn-outline-danger py-1 px-2"
                              title="Delete application"
                            >
                              <i className={`fas ${isDeleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="d-md-none d-flex flex-column">
            {paged.map((v) => {
              const isDeleting = deletingIds.includes(v.id);
              const createdAt = (v as { createdAt?: string }).createdAt;
              return (
                <div
                  key={v.id}
                  className="p-3 border-bottom"
                  style={{
                    backgroundColor: !v.read ? '#F8FAFF' : '#FFFFFF',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="d-flex align-items-center gap-2">
                        {!v.read && (
                          <span
                            className="rounded-circle bg-primary flex-shrink-0"
                            style={{ width: '8px', height: '8px' }}
                          />
                        )}
                        <span
                          className={`small text-dark ${!v.read ? 'fw-bold' : 'fw-semibold'}`}
                          style={singleLineTruncateStyle}
                        >
                          {v.name || 'Unnamed Applicant'}
                        </span>
                      </div>
                      <div
                        className="text-muted"
                        style={{ fontSize: '0.76rem', ...singleLineTruncateStyle }}
                      >
                        {v.email || 'No email'}
                      </div>
                    </div>
                    <span
                      className={`badge rounded-pill flex-shrink-0 ${
                        v.read ? 'bg-light text-secondary border' : 'bg-primary text-white'
                      }`}
                    >
                      {v.read ? 'Read' : 'Unread'}
                    </span>
                  </div>

                  <div
                    className="small fw-semibold text-primary mt-2"
                    style={singleLineTruncateStyle}
                  >
                    {v.interest?.trim() || 'General Volunteering'}
                  </div>
                  <p className="small text-muted mb-2 mt-1" style={twoLineClampStyle}>
                    {makePreview(v.details || v.skills, 'No additional details')}
                  </p>

                  <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top">
                    <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                      {formatShortDate(createdAt)}
                    </span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={() => onView(v)}
                        className="btn btn-sm btn-outline-primary py-1 px-2"
                      >
                        <i className="fas fa-eye me-1" /> View Application
                      </button>
                      {canDeleteInbox && (
                        <button
                          type="button"
                          onClick={() => onDelete(v)}
                          disabled={isDeleting}
                          className="btn btn-sm btn-outline-danger py-1 px-2"
                          aria-label="Delete application"
                        >
                          <i className={`fas ${isDeleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <PaginationBar
            currentPage={safePage}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  );
}
