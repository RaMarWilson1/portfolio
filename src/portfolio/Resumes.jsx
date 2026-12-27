import React, { useEffect, useState } from "react";
import { composeResumeCatalog } from "../content/resumeCatalog";
import { fetchJson } from "../lib/fetchJson";
import { trackClick } from "../lib/analytics";
import "./portfolio.css";

const trackResume = (resume, action) =>
  trackClick("resume_opened", { location: "resume_library", role: resume.id, action });

function ResumeActions({ resume }) {
  const label = [resume.title, resume.date, resume.description].filter(Boolean).join(", ");
  return (
    <div className="rw-resume-actions">
      <a className="visit" href={resume.href} target="_blank" rel="noopener noreferrer"
        aria-label={`View ${label} résumé (PDF, opens in a new tab)`}
        onClick={trackResume(resume, "view")}>View PDF ↗</a>
      <a className="visit alt" href={resume.downloadHref || resume.href} download={resume.filename}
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
          {featured && <span className="rw-resume-badge">Featured · Current</span>}
          <span>{resume.date} · PDF · {resume.pages} {resume.pages === 1 ? "page" : "pages"}</span>
        </div>
        {featured ? <h2>{resume.title}</h2> : <h3>{resume.title}</h3>}
        <p>{resume.description}</p>
      </div>
      <ResumeActions resume={resume} />
    </article>
  );
}

function ResumeArchive({ groups }) {
  const count = groups.reduce((total, group) => total + group.resumes.length, 0);
  return (
    <section className="rw-resume-archive" id="archive" aria-labelledby="archive-title">
      <div className="rw-resume-group-heading">
        <h2 id="archive-title">Résumé archive</h2>
        <span className="mono">{count} versions</span>
      </div>
      <p>Past editions, grouped by role and ordered newest first. These are historical snapshots; the résumés above are the current versions.</p>
      <div className="rw-archive-groups">
        {groups.map((group) => (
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
  const [catalog, setCatalog] = useState(() => composeResumeCatalog());
  useEffect(() => {
    let alive = true;
    fetchJson("/api/resumes", { cache: "no-store" }).then((data) => {
      if (alive && data.featured && Array.isArray(data.currentGroups) && Array.isArray(data.archiveGroups)) setCatalog(data);
    }).catch(() => {}); // The verified static library remains available if storage is offline.
    return () => { alive = false; };
  }, []);
  return (
    <div className="pf rw-resumes">
      <div className="wrap">
        <header className="rw-resume-header">
          <span className="mono rw-resume-kicker">Career / Résumé</span>
          <h1>Résumé.</h1>
          <p>My current résumés are tailored to engineering, startup, and product roles. Start with my featured résumé or explore previous editions by role.</p>
          <a className="rw-archive-jump" href="#archive">Browse the full résumé archive ↓</a>
        </header>
        <ResumeCard resume={catalog.featured} featured />
        {catalog.currentGroups.map((group) => (
          <section className="rw-resume-group" key={group.title}>
            <div className="rw-resume-group-heading">
              <h2>{group.title}</h2>
              <span className="mono">{String(group.resumes.length).padStart(2, "0")} {group.resumes.length === 1 ? "version" : "versions"}</span>
            </div>
            {group.description && <p>{group.description}</p>}
            <div className="rw-resume-grid">
              {group.resumes.map((resume) => <ResumeCard key={resume.id} resume={resume} />)}
            </div>
          </section>
        ))}
        <ResumeArchive groups={catalog.archiveGroups} />
      </div>
    </div>
  );
}
