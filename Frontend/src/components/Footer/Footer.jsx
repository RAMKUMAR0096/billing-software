
import { Globe, Mail, Phone } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-item">
          <Globe />
          <span>www.jothisoftwaresolutions.com</span>
        </div>

        <span className="footer-divider">|</span>

        <div className="footer-item">
          <Mail />
          <span>jssolution247@gmail.com</span>
        </div>

        <span className="footer-divider">|</span>

        <div className="footer-item">
          <Phone />
          <span>8015566147, 8925350147</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
