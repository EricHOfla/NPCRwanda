'use client';

import React, { useEffect } from 'react';
import type {
  ContactMessage,
  JobApplication,
  VolunteerApplication,
} from '@/context/DataContext';

export type ActiveSubmission =
  | { kind: 'message'; item: ContactMessage }
  | { kind: 'job'; item: JobApplication }
  | { kind: 'volunteer'; item: VolunteerApplication };

interface SubmissionDetailModalProps {
  submission: ActiveSubmission | null;
  onClose: () => void;
  canManageInbox: boolean;
  canDeleteInbox: boolean;
  isDeleting: boolean;
  onMarkMessageRead: (id: string) => void;
  onDeleteMessage: (item: ContactMessage) => Promise<void>;
  onMarkVolunteerRead: (id: string) => void;
  onDeleteVolunteer: (item: VolunteerApplication) => Promise<void>;
  onMarkJobRead: (id: string, read?: boolean) => void;
  onUpdateJobStatus: (id: string, status: string) => void;
  onDeleteJob: (item: JobApplication) => Promise<void>;
}

const JOB_STATUSES = ['Pending', 'Reviewed', 'Shortlisted', 'Rejected'] as const;

export function formatSubmissionDate(
  rawDate?: string | null,
  fallbackDate?: string | null
): string {
  const value = (rawDate || fallbackDate || '').trim();
  if (!value) return 'Date unavailable';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

function getJobStatusButtonClass(current: string | undefined, target: string): string {
  if ((current || 'Pending') !== target) return 'btn-outline-secondary';
  switch (target) {
    case 'Shortlisted':
      return 'btn-success';
    case 'Rejected':
      return 'btn-danger';
    case 'Reviewed':
      return 'btn-info text-white';
    default:
      return 'btn-warning text-dark';
  }
}

const longTextContainerStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  padding: '16px 18px',
  fontSize: '0.94rem',
  lineHeight: 1.7,
  color: '#1E293B',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
};

const wrapAnywhereStyle: React.CSSProperties = {
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  minWidth: 0,
};

export default function SubmissionDetailModal({
  submission,
  onClose,
  canManageInbox,
  canDeleteInbox,
  isDeleting,
  onMarkMessageRead,
  onDeleteMessage,
  onMarkVolunteerRead,
  onDeleteVolunteer,
  onMarkJobRead,
  onUpdateJobStatus,
  onDeleteJob,
}: SubmissionDetailModalProps) {
  useEffect(() => {
    if (!submission) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submission, onClose]);

  if (!submission) return null;

  const isMessage = submission.kind === 'message';
  const isJob = submission.kind === 'job';
  const isVolunteer = submission.kind === 'volunteer';

  const headerTitle = isMessage
    ? submission.item.subject?.trim() || 'Contact Message'
    : isJob
      ? submission.item.fullName?.trim() || 'Job Application'
      : submission.item.name?.trim() || 'Volunteer Application';

  const headerSubtitle = isMessage
    ? 'Incoming Contact Message'
    : isJob
      ? `Job Application · ${submission.item.careerTitle || 'General Vacancy'}`
      : 'Volunteer Application';

  const emailAddress = submission.item.email?.trim() || '';
  const isRead = submission.item.read;

  const mailtoHref = emailAddress
    ? `mailto:${encodeURIComponent(emailAddress)}?subject=${encodeURIComponent(
        isMessage
          ? `Re: ${submission.item.subject || 'Your inquiry to NPC Rwanda'}`
          : isJob
            ? `Regarding your application for ${submission.item.careerTitle || 'NPC Rwanda'}`
            : 'Regarding your Volunteer Application with NPC Rwanda'
      )}`
    : '';

  const timestampedItem = submission.item as { createdAt?: string };
  const dateDisplay = isMessage
    ? formatSubmissionDate(timestampedItem.createdAt, submission.item.date)
    : formatSubmissionDate(timestampedItem.createdAt);

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-detail-title"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(2px)',
        zIndex: 1080,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg"
        style={{ maxWidth: '780px' }}
      >
        <div
          className="modal-content border-0 shadow-lg"
          style={{ borderRadius: '16px', overflow: 'hidden' }}
        >
          {/* Header */}
          <div
            className="modal-header border-0 text-white px-4 py-3"
            style={{
              background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 100%)',
            }}
          >
            <div style={{ minWidth: 0, flex: 1, paddingRight: '12px' }}>
              <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                <span
                  className="badge rounded-pill"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    color: '#E2E8F0',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                  }}
                >
                  {headerSubtitle}
                </span>
                <span
                  className={`badge rounded-pill ${
                    isRead ? 'bg-light text-dark' : 'bg-warning text-dark'
                  }`}
                  style={{ fontSize: '0.7rem', fontWeight: 700 }}
                >
                  {isRead ? 'Read' : 'Unread'}
                </span>
                {isJob && (
                  <span
                    className={`badge rounded-pill ${getJobStatusBadgeClass(
                      submission.item.status
                    )}`}
                    style={{ fontSize: '0.7rem', fontWeight: 700 }}
                  >
                    {submission.item.status || 'Pending'}
                  </span>
                )}
              </div>
              <h5
                id="submission-detail-title"
                className="modal-title fw-bold mb-0 text-white"
                style={{
                  fontSize: '1.15rem',
                  lineHeight: 1.35,
                  ...wrapAnywhereStyle,
                }}
              >
                {headerTitle}
              </h5>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white flex-shrink-0"
              onClick={onClose}
              aria-label="Close"
            />
          </div>

          {/* Scrollable Body */}
          <div
            className="modal-body p-4"
            style={{ background: '#F8FAFC', overflowX: 'hidden' }}
          >
            {/* Metadata Card */}
            <div
              className="p-3 rounded-3 mb-4 bg-white"
              style={{ border: '1px solid #E2E8F0' }}
            >
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <span
                    className="d-block text-uppercase fw-bold text-muted mb-1"
                    style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                  >
                    {isMessage ? 'Sender Name' : 'Applicant Name'}
                  </span>
                  <div
                    className="fw-semibold text-dark d-flex align-items-start gap-2"
                    style={{ fontSize: '0.92rem', ...wrapAnywhereStyle }}
                  >
                    <i className="fas fa-user text-primary mt-1 flex-shrink-0" />
                    <span>
                      {isJob
                        ? submission.item.fullName || 'Not provided'
                        : submission.item.name || 'Not provided'}
                    </span>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <span
                    className="d-block text-uppercase fw-bold text-muted mb-1"
                    style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                  >
                    Email Address
                  </span>
                  <div
                    className="d-flex align-items-start gap-2"
                    style={{ fontSize: '0.92rem', ...wrapAnywhereStyle }}
                  >
                    <i className="fas fa-envelope text-primary mt-1 flex-shrink-0" />
                    {emailAddress ? (
                      <a
                        href={`mailto:${emailAddress}`}
                        className="text-decoration-none fw-medium text-primary"
                        style={wrapAnywhereStyle}
                      >
                        {emailAddress}
                      </a>
                    ) : (
                      <span className="text-muted fst-italic">Not provided</span>
                    )}
                  </div>
                </div>

                {isMessage && (
                  <div className="col-12 col-sm-6">
                    <span
                      className="d-block text-uppercase fw-bold text-muted mb-1"
                      style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                    >
                      Subject
                    </span>
                    <div
                      className="text-dark fw-medium d-flex align-items-start gap-2"
                      style={{ fontSize: '0.9rem', ...wrapAnywhereStyle }}
                    >
                      <i className="fas fa-tag text-muted mt-1 flex-shrink-0" />
                      <span>{submission.item.subject?.trim() || 'No subject'}</span>
                    </div>
                  </div>
                )}

                {isJob && (
                  <>
                    <div className="col-12 col-sm-6">
                      <span
                        className="d-block text-uppercase fw-bold text-muted mb-1"
                        style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                      >
                        Phone Number
                      </span>
                      <div
                        className="text-dark fw-medium d-flex align-items-start gap-2"
                        style={{ fontSize: '0.9rem', ...wrapAnywhereStyle }}
                      >
                        <i className="fas fa-phone text-primary mt-1 flex-shrink-0" />
                        {submission.item.phone?.trim() ? (
                          <a
                            href={`tel:${submission.item.phone}`}
                            className="text-decoration-none text-dark"
                          >
                            {submission.item.phone}
                          </a>
                        ) : (
                          <span className="text-muted fst-italic">Not provided</span>
                        )}
                      </div>
                    </div>

                    <div className="col-12 col-sm-6">
                      <span
                        className="d-block text-uppercase fw-bold text-muted mb-1"
                        style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                      >
                        Position Applied For
                      </span>
                      <div
                        className="text-dark fw-semibold d-flex align-items-start gap-2"
                        style={{ fontSize: '0.9rem', ...wrapAnywhereStyle }}
                      >
                        <i className="fas fa-briefcase text-primary mt-1 flex-shrink-0" />
                        <span>
                          {submission.item.careerTitle?.trim() || 'General Vacancy'}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {isVolunteer && (
                  <div className="col-12 col-sm-6">
                    <span
                      className="d-block text-uppercase fw-bold text-muted mb-1"
                      style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                    >
                      Interest Area
                    </span>
                    <div
                      className="text-dark fw-semibold d-flex align-items-start gap-2"
                      style={{ fontSize: '0.9rem', ...wrapAnywhereStyle }}
                    >
                      <i className="fas fa-hands-helping text-primary mt-1 flex-shrink-0" />
                      <span>{submission.item.interest?.trim() || 'Not specified'}</span>
                    </div>
                  </div>
                )}

                <div className="col-12 col-sm-6">
                  <span
                    className="d-block text-uppercase fw-bold text-muted mb-1"
                    style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}
                  >
                    {isMessage ? 'Date Received' : 'Submission Date'}
                  </span>
                  <div
                    className="text-muted d-flex align-items-start gap-2"
                    style={{ fontSize: '0.88rem' }}
                  >
                    <i className="fas fa-clock text-muted mt-1 flex-shrink-0" />
                    <span>{dateDisplay}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Job Application Status & CV Section */}
            {isJob && (
              <>
                <div
                  className="p-3 rounded-3 mb-4 bg-white"
                  style={{ border: '1px solid #E2E8F0' }}
                >
                  <label
                    className="d-block text-uppercase fw-bold text-muted mb-2"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                  >
                    Application Status
                  </label>
                  <div className="d-flex gap-2 align-items-center flex-wrap">
                    {JOB_STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateJobStatus(submission.item.id, st)}
                        className={`btn btn-sm ${getJobStatusButtonClass(
                          submission.item.status,
                          st
                        )}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    className="d-block text-uppercase fw-bold text-muted mb-2"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                  >
                    Attached Resume / CV
                  </label>
                  {submission.item.resumeUrl ? (
                    <div
                      className="p-3 rounded-3 bg-white d-flex justify-content-between align-items-center flex-wrap gap-3"
                      style={{ border: '1px solid #E2E8F0' }}
                    >
                      <div
                        className="d-flex align-items-center gap-3"
                        style={{ minWidth: 0, flex: '1 1 220px' }}
                      >
                        <div
                          className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                          style={{
                            width: '42px',
                            height: '42px',
                            background: '#FEF2F2',
                            color: '#DC2626',
                          }}
                        >
                          <i className="fas fa-file-pdf fs-5" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <span className="fw-semibold small d-block text-dark">
                            Curriculum Vitae / Resume
                          </span>
                          <span
                            className="text-muted d-block text-truncate"
                            style={{ fontSize: '0.78rem', maxWidth: '340px' }}
                            title={submission.item.resumeUrl}
                          >
                            {submission.item.resumeUrl.split('/').pop() || 'Attached Document'}
                          </span>
                        </div>
                      </div>
                      <div className="d-flex gap-2 flex-wrap">
                        <a
                          href={submission.item.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-secondary btn-sm fw-semibold"
                        >
                          <i className="fas fa-external-link-alt me-1" /> Open
                        </a>
                        <a
                          href={submission.item.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm fw-semibold"
                          download
                        >
                          <i className="fas fa-download me-1" /> Download CV
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="p-3 rounded-3 bg-white text-muted small"
                      style={{ border: '1px dashed #CBD5E1' }}
                    >
                      <i className="fas fa-info-circle me-2" />
                      No resume or CV document was attached with this application.
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Long Text Content */}
            {isMessage && (
              <div>
                <label
                  className="d-block text-uppercase fw-bold text-muted mb-2"
                  style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                >
                  Message Body
                </label>
                <div style={longTextContainerStyle}>
                  {submission.item.message?.trim() ? (
                    submission.item.message
                  ) : (
                    <span className="text-muted fst-italic">No message body provided.</span>
                  )}
                </div>
              </div>
            )}

            {isJob && (
              <div>
                <label
                  className="d-block text-uppercase fw-bold text-muted mb-2"
                  style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                >
                  Cover Letter &amp; Motivation Statement
                </label>
                <div style={longTextContainerStyle}>
                  {submission.item.coverLetter?.trim() ? (
                    submission.item.coverLetter
                  ) : (
                    <span className="text-muted fst-italic">
                      No cover letter provided.
                    </span>
                  )}
                </div>
              </div>
            )}

            {isVolunteer && (
              <div className="d-flex flex-column gap-4">
                <div>
                  <label
                    className="d-block text-uppercase fw-bold text-muted mb-2"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                  >
                    Skills &amp; Background
                  </label>
                  <div style={longTextContainerStyle}>
                    {submission.item.skills?.trim() ? (
                      submission.item.skills
                    ) : (
                      <span className="text-muted fst-italic">
                        No skills or background specified.
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    className="d-block text-uppercase fw-bold text-muted mb-2"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}
                  >
                    Motivation &amp; Additional Details
                  </label>
                  <div style={longTextContainerStyle}>
                    {submission.item.details?.trim() ? (
                      submission.item.details
                    ) : (
                      <span className="text-muted fst-italic">
                        No additional details provided.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer bg-white border-top px-4 py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div className="d-flex gap-2 flex-wrap">
              {mailtoHref && (
                <a
                  href={mailtoHref}
                  className="btn btn-outline-primary btn-sm fw-semibold"
                >
                  <i className="fas fa-reply me-1" /> Reply via Email
                </a>
              )}
              {!isRead &&
                (isJob || canManageInbox) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isMessage) onMarkMessageRead(submission.item.id);
                      else if (isVolunteer) onMarkVolunteerRead(submission.item.id);
                      else if (isJob) onMarkJobRead(submission.item.id, true);
                    }}
                    className="btn btn-success btn-sm fw-semibold"
                  >
                    <i className="fas fa-check me-1" /> Mark as Read
                  </button>
                )}
            </div>

            <div className="d-flex gap-2 flex-wrap">
              {canDeleteInbox && (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={async () => {
                    if (isMessage) await onDeleteMessage(submission.item);
                    else if (isVolunteer) await onDeleteVolunteer(submission.item);
                    else if (isJob) await onDeleteJob(submission.item);
                  }}
                  className="btn btn-outline-danger btn-sm fw-semibold"
                >
                  <i className="fas fa-trash me-1" />
                  {isDeleting ? 'Deleting…' : 'Delete'}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary btn-sm fw-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
