import React from "react";
import { FEATURED_RESUME, RESUME_GROUPS, RESUME_RELEASE } from "../content/resumes";
import { ARCHIVE_GROUPS } from "../content/resumeArchive";
import { trackClick } from "../lib/analytics";
import "./portfolio.css";

const trackResume = (resume, action) =>
  trackClick("resume_opened", { location: "resume_library", role: resume.id, action });

function ResumeActions({ resume }) {
  const label = resume.date ? `${resume.title}, ${resume.date}, ${resume.description}` : resume.title;
  return (
    <div className="rw-resume-actions">
      <a className="visit" href={resume.href} target="_blank" rel="noopener noreferrer"
        aria-label={`View ${label} résumé (PDF, opens in a new tab)`}
        onClick={trackResume(resume, "view")}>View PDF ↗</a>
      <a className="visit alt" href={resume.href} download={resume.filename}
        aria-label={`Download ${label} résumé`}
        onClick={trackResume(resume, "download")}>Download ↓</a>
    </div>
  );
}

function ResumeCard({ resume, featured = false }) {
  return (
    <article className={`rw-resume-card${featured ? " rw-resume-featured" : ""}`}>
      <div className="rw-resume-card-copy">
        <div className="mono rw-resume-meta">
          {featured && <span className="rw-resume-badge">Featured · Latest</span>}
          <span>{RESUME_RELEASE} · PDF · 1 page</span>
        </div>
        {featured ? <h2>{resume.title}</h2> : <h3>{resume.title}</h3>}
        <p>{resume.description}</p>
      </div>
      <ResumeActions resume={resume} />
    </article>
  );
}

function ResumeArchive() {
  const count = ARCHIVE_GROUPS.reduce((total, group) => total + group.resumes.length, 0);
  return (
    <section className="rw-resume-archive" id="archive" aria-labelledby="archive-title">
      <div className="rw-resume-group-heading">
        <h2 id="archive-title">Résumé archive</h2>
        <span className="mono">{count} versions</span>
      </div>
      <p>Past editions from 2023 to 2026, grouped by role and ordered newest first. These are historical snapshots; the November 2026 résumés above are the current versions.</p>
      <div className="rw-archive-groups">
        {ARCHIVE_GROUPS.map((group) => (
          <details className="rw-archive-group" key={group.title}>
            <summary>
              <span>{group.title}</span>
              <span className="rw-archive-count mono">{group.resumes.length} {group.resumes.length === 1 ? "version" : "versions"}</span>
              <span className="rw-archive-chevron" aria-hidden="true">+</span>
            </summary>
            <ul className="rw-archive-list">
              {group.resumes.map((resume) => (
                <li className="rw-archive-row" key={resume.id}>
                  <div className="rw-archive-copy">
                    <span className="mono rw-resume-meta">{resume.date} · PDF · {resume.pages} {resume.pages === 1 ? "page" : "pages"}</span>
                    <h3>{resume.title}</h3>
                    <p>{resume.description}</p>
                  </div>
                  <ResumeActions resume={resume} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function Resumes() {
  return (
    <div className="pf rw-resumes">
      <div className="wrap">
        <header className="rw-resume-header">
          <span className="mono rw-resume-kicker">Career / Résumé</span>
          <h1>Résumé.</h1>
          <p>My current résumés are tailored to engineering, startup, and product roles. Start with my latest full-stack version or explore previous editions by role.</p>
          <a className="rw-archive-jump" href="#archive">Browse the full résumé archive ↓</a>
        </header>
        <ResumeCard resume={FEATURED_RESUME} featured />
        {RESUME_GROUPS.map((group) => (
          <section className="rw-resume-group" key={group.title}>
            <div className="rw-resume-group-heading">
              <h2>{group.title}</h2>
              <span className="mono">{String(group.resumes.length).padStart(2, "0")} {group.resumes.length === 1 ? "version" : "versions"}</span>
            </div>
            <p>{group.description}</p>
            <div className="rw-resume-grid">
              {group.resumes.map((resume) => <ResumeCard key={resume.id} resume={resume} />)}
            </div>
          </section>
        ))}
        <ResumeArchive />
      </div>
    </div>
  );
}
