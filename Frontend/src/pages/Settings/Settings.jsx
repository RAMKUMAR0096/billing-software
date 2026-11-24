
import Layout from "../../components/Layout/AppLayout";
import "./Settings.css";

function Settings() {
  const manualUrl = "/documents/Billing_Software_User_Manual.pdf";

  return (
    <Layout>
      <div className="settings-page">
        <h1>Settings</h1>
        <p>Manage your account settings.</p>

        <div className="settings-card">
          <h2>User Manual</h2>
          <p>
            View the Billing Software user guide for instructions
            on using the application modules.
          </p>

          <a
            href={manualUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="manual-button"
          >
            Open User Manual
          </a>
        </div>
      </div>
    </Layout>
  );
}

export default Settings;
