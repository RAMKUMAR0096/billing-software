
import React, { useState } from "react";
import "./Settings.css";

import pdfFile from "../../api/Billing_Software.pdf";

function Settings() {
  const [showPdf, setShowPdf] = useState(false);

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h2>Settings</h2>
          <p>Manage your account settings.</p>
        </div>
      </div>

      {!showPdf ? (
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
      ) : (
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
      )}
    </div>
  );
}

export default Settings;
