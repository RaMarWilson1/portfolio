import React from "react";
import { FEATURED_RESUME, RESUME_GROUPS, RESUME_RELEASE } from "../content/resumes";
import { trackClick } from "../lib/analytics";
import "./portfolio.css";

const trackResume = (resume, action) =>
  trackClick("resume_opened", { location: "resume_library", role: resume.id, action });

function ResumeActions({ resume }) {
  return (
    <div className="rw-resume-actions">
      <a className="visit" href={resume.href} target="_blank" rel="noopener noreferrer"
        aria-label={`View ${resume.title} résumé (PDF, opens in a new tab)`}
        onClick={trackResume(resume, "view")}>View PDF ↗</a>
      <a className="visit alt" href={resume.href} download={resume.filename}
        aria-label={`Download ${resume.title} résumé`}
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

export default function Resumes() {
  return (
    <div className="pf rw-resumes">
      <div className="wrap">
        <header className="rw-resume-header">
          <span className="mono rw-resume-kicker">Career / Résumé</span>
          <h1>Résumé.</h1>
          <p>Four versions of my résumé, tailored to engineering, startup, and product roles. Start with my full-stack résumé, or choose the version that best fits the opportunity.</p>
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
      </div>
    </div>
  );
}
