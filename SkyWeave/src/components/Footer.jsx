import React from 'react';
import { Mountain, Heart } from 'lucide-react';
import './Footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <Mountain size={24} />
            <span>SkyWeave</span>
          </div>
          <p className="footer-tagline">
            Mapping Nepal's trails with technology and community
          </p>
        </div>
        <div className="footer-bottom">
          <p>© {currentYear} SkyWeave. Made with <Heart size={14} /> for Nepal</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
