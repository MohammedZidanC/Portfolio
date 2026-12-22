'use client';
import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';

interface Cert {
  title: string;
  issuer: string;
  date: string;
  tags: string[];
  detail?: string;
  verify?: string;
  pdf?: string;
  preview?: string;
  previewPages?: number;
  type: 'technical' | 'soft' | 'award' | 'membership' | 'community';
}

interface Props {
  cert: Cert;
  index: number;
  hidden: boolean;
}

export default function CertCard({ cert, index, hidden }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isAward = cert.type === 'award';
  const previewBase = cert.pdf
    ?.replace('/Certifications/', '/CertificationPreviews/')
    .replace(/\.pdf$/i, '');

  const openCertificate = () => {
    if (dialogRef.current && !dialogRef.current.open) {
      document.body.classList.add('certificate-open');
      dialogRef.current.showModal();
    }
  };

  const closeCertificate = () => dialogRef.current?.close();

  return (
    <>
      <article hidden={hidden} className="record" data-scroll-reveal
        style={{ '--reveal-delay': `${(index % 3) * 45}ms` } as CSSProperties}>
        <div>
          <p>{cert.issuer}</p>
          <h3>{cert.title}</h3>
        </div>
        <div className="topics">{cert.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        <span className="issue-date">{cert.date}</span>
        <button type="button" onClick={openCertificate} aria-haspopup="dialog"
          aria-label={`Open ${cert.title} certificate from ${cert.issuer}`}>
          {isAward ? 'View award' : 'View certificate'} <span aria-hidden="true">↗</span>
        </button>
      </article>

      <dialog
        ref={dialogRef}
        className="certificate-dialog"
        aria-labelledby={`certificate-title-${index}`}
        onClick={event => { if (event.target === event.currentTarget) closeCertificate(); }}
        onClose={() => document.body.classList.remove('certificate-open')}
      >
        <header className="certificate-dialog-header">
          <div>
            <p className="certificate-dialog-issuer">{cert.issuer} · {cert.date}</p>
            <h2 id={`certificate-title-${index}`}>{cert.title}</h2>
          </div>
          <button type="button" className="certificate-dialog-close" onClick={() => dialogRef.current?.close()} aria-label="Close certificate preview">×</button>
        </header>
        <div className="certificate-dialog-body">
          <div className="certificate-preview">
            {cert.preview ? (
              <Image src={cert.preview} width={1200} height={1600} sizes="(max-width: 700px) 88vw, 60vw" className="certificate-preview-image" alt={`${cert.title} certificate`} />
            ) : previewBase ? Array.from({ length: cert.previewPages ?? 1 }, (_, pageIndex) => (
              <div className="certificate-preview-page" key={pageIndex}>
                <Image
                  fill
                  src={`${previewBase}${pageIndex === 0 ? '' : `-${pageIndex + 1}`}.webp`}
                  sizes="(max-width: 700px) 92vw, 66vw"
                  className="certificate-preview-image"
                  alt={`${cert.title} certificate, page ${pageIndex + 1}`}
                />
              </div>
            )) : (
              <div className="certificate-record">
                <span>{isAward ? 'REPORTED RECOGNITION' : 'DOCUMENTED CREDENTIAL'}</span>
                <strong>{isAward ? '1st Prize' : 'Certificate of Merit'}</strong>
                <p>{cert.issuer}<br />{cert.date}</p>
                <small>{isAward ? 'Team attribution and event date need confirmation.' : 'The source scan is not published.'}</small>
              </div>
            )}
          </div>
          <div className="certificate-dialog-details">
            <span className="certificate-dialog-label">RECORD DETAILS</span>
            <p>{cert.detail ?? 'Certificate of completion.'}</p>
            <div className="certificate-dialog-tags">{cert.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            <div className="certificate-dialog-actions">
              {cert.pdf && (
                <a href={cert.pdf} target="_blank" rel="noopener noreferrer" className="certificate-pdf-link">
                  Open original PDF ↗
                </a>
              )}
              {cert.verify && <a href={cert.verify} target="_blank" rel="noopener noreferrer">Verify with issuer ↗</a>}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
