import { useEffect } from "react";
import {
  MdClose,
  MdOpenInNew,
  MdFullscreen,
  MdFullscreenExit,
  MdDownload,
} from "react-icons/md";
import { config } from "../config";
import "./styles/ResumeViewer.css";

type ViewMode = "mini" | "large";

interface ResumeViewerProps {
  open: boolean;
  viewMode: ViewMode;
  onClose: () => void;
  onToggleSize: () => void;
}

const ResumeViewer = ({
  open,
  viewMode,
  onClose,
  onToggleSize,
}: ResumeViewerProps) => {
  const resumeUrl = config.contact.resume;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`resume-viewer-root ${viewMode === "large" ? "is-large" : "is-mini"}`}
      data-cursor="disable"
    >
      {/* Outside click closes in both mini + large */}
      <button
        type="button"
        className={`resume-viewer-backdrop ${viewMode === "mini" ? "is-soft" : ""}`}
        aria-label="Close resume viewer"
        onClick={onClose}
      />

      <div
        className="resume-viewer-window"
        role="dialog"
        aria-label="Resume viewer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="resume-viewer-chrome">
          <div className="resume-viewer-title">
            <span className="resume-viewer-dot" />
            <div>
              <strong>Resume</strong>
              <p>Kapil Budlakoti</p>
            </div>
          </div>

          <div className="resume-viewer-actions">
            <button
              type="button"
              className="resume-action"
              title={viewMode === "mini" ? "Large view" : "Small view"}
              onClick={onToggleSize}
            >
              {viewMode === "mini" ? <MdFullscreen /> : <MdFullscreenExit />}
              <span>{viewMode === "mini" ? "Large" : "Mini"}</span>
            </button>
            <a
              className="resume-action"
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in new page"
            >
              <MdOpenInNew />
              <span>Open</span>
            </a>
            <a
              className="resume-action"
              href={resumeUrl}
              download="Kapil_Budlakoti.pdf"
              title="Download resume"
            >
              <MdDownload />
              <span>Save</span>
            </a>
            <button
              type="button"
              className="resume-action resume-action-close"
              title="Close"
              onClick={onClose}
            >
              <MdClose />
            </button>
          </div>
        </div>

        <div className="resume-viewer-body">
          {viewMode === "large" && (
            <aside className="resume-viewer-side">
              <p className="resume-side-label">View</p>
              <button
                type="button"
                className="resume-side-btn active"
                onClick={onToggleSize}
              >
                <MdFullscreenExit />
                Compact window
              </button>
              <a
                className="resume-side-btn"
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MdOpenInNew />
                Open full page
              </a>
              <a
                className="resume-side-btn"
                href={resumeUrl}
                download="Kapil_Budlakoti.pdf"
              >
                <MdDownload />
                Download PDF
              </a>
              <div className="resume-side-meta">
                <span>PDF</span>
                <span>Quick preview</span>
              </div>
            </aside>
          )}

          <div className="resume-viewer-frame-wrap">
            <iframe
              title="Kapil Budlakoti Resume"
              src={`${resumeUrl}#toolbar=0&navpanes=0&scrollbar=1`}
              className="resume-viewer-frame"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeViewer;
