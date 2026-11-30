
import React, { useState } from "react";
import "./Settings.css";

import pdfFile from "../../api/Billing_Software.pdf";
import videoFile from "../../api/Billing_Software_Updated_Compressed.mp4";

function Settings() {
  const [showPdf, setShowPdf] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h2>Settings</h2>
          <p>Manage your account settings.</p>
        </div>
      </div>

      {!showPdf && !showVideo ? (
        <>
          {/* PDF DOCUMENT */}
          <div className="settings-card">
            <div className="document-info">
              <span className="pdf-icon">📄</span>
              <div>
                <h3>Billing Software User Manual</h3>
                <p>PDF Document</p>
              </div>
            </div>

            <button
              className="open-pdf-button"
              onClick={() => setShowPdf(true)}
            >
              Open PDF
            </button>
          </div>

          {/* DEMO VIDEO */}
          <div className="settings-card">
            <div className="document-info">
              <span className="pdf-icon">🎬</span>
              <div>
                <h3>Billing Software Demo Video</h3>
                <p>MP4 Video</p>
              </div>
            </div>

            <button
              className="open-pdf-button"
              onClick={() => setShowVideo(true)}
            >
              Watch Video
            </button>
          </div>
        </>
      ) : showPdf ? (
        <div className="pdf-section">
          <div className="pdf-toolbar">
            <h3>Billing Software User Manual</h3>

            <div>
              <a
                href={pdfFile}
                target="_blank"
                rel="noopener noreferrer"
                className="open-new-tab"
              >
                Open in New Tab
              </a>

              <button onClick={() => setShowPdf(false)}>
                Back to Settings
              </button>
            </div>
          </div>

          <iframe
            src={pdfFile}
            title="Billing Software User Manual PDF"
            className="pdf-frame"
          />
        </div>
      ) : (
        <div className="pdf-section">
          <div className="pdf-toolbar">
            <h3>Billing Software Demo Video</h3>

            <div>
              <a
                href={videoFile}
                target="_blank"
                rel="noopener noreferrer"
                className="open-new-tab"
              >
                Open in New Tab
              </a>

              <button onClick={() => setShowVideo(false)}>
                Back to Settings
              </button>
            </div>
          </div>

          <video
            controls
            preload="metadata"
            className="pdf-frame"
            style={{
              width: "100%",
              height: "auto",
              maxHeight: "650px",
              background: "#000",
              borderRadius: "8px"
            }}
          >
            <source src={videoFile} type="video/mp4" />
            Your browser does not support video playback.
          </video>
        </div>
      )}
    </div>
  );
}

export default Settings;
