import React from 'react';
import { Link } from 'react-router-dom';
import { Mountain, Map, Camera, Users, Shield, AlertTriangle, MapPin, Compass } from 'lucide-react';
import WeatherCard from '../components/WeatherCard';

function Home() {
  const features = [
    {
      icon: Map,
      title: 'Trail Mapping',
      description: 'Create accurate maps of rural trails using drone imagery',
      color: '#2563eb'
    },
    {
      icon: Users,
      title: 'Community Input',
      description: 'Local communities share landmarks and trail information',
      color: '#059669'
    },
    {
      icon: Shield,
      title: 'Safety Alerts',
      description: 'Get real-time warnings about hazards and weather',
      color: '#dc2626'
    },
    {
      icon: Camera,
      title: 'AR Navigation',
      description: 'Navigate trails with augmented reality guidance',
      color: '#f59e0b'
    }
  ];

  return (
    <div className="home">
      {/* Simple Hero */}
      <section className="hero">
        <div className="container">
          <h1>Map Nepal's Trails with AI</h1>
          <p className="subtitle">
            Using drones and computer vision to map unmapped trails. 
            Navigate safely with community help and real-time alerts.
          </p>
          <div className="hero-actions">
            <Link to="/map" className="btn btn-primary">
              <Map size={20} />
              View Maps
            </Link>
            <Link to="/ar" className="btn btn-secondary">
              <Camera size={20} />
              AR Navigation
            </Link>
            <Link to="/drone" className="btn btn-outline">
              Drone Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Simple Features */}
      <section className="features">
        <div className="container">
          <h2>What We Do</h2>
          <p className="features-subtitle">
            Combining drone technology, AI, and community knowledge to make trail navigation safer and more accessible
          </p>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, description, color }) => (
              <div key={title} className="feature-box">
                <div className="feature-icon" style={{ backgroundColor: `${color}15` }}>
                  <Icon size={28} style={{ color }} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Weather */}
      <section className="weather">
        <div className="container">
          <h2>Trail Weather Conditions</h2>
          <p className="weather-subtitle">
            Real-time weather updates to help you plan your trek safely
          </p>
          <WeatherCard />
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Explore Nepal's Trails?</h2>
            <p>Join thousands of trekkers using AI-powered navigation to discover hidden paths and stay safe on every adventure</p>
            <div className="cta-actions">
              <Link to="/map" className="btn btn-primary btn-large">
                <Map size={20} />
                Browse Trail Maps
              </Link>
              <Link to="/ar" className="btn btn-outline btn-large">
                <Camera size={20} />
                Try AR Navigation
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .home {
          background: #ffffff;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* Hero */
        .hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          background: linear-gradient(to bottom, #f8fafc, #ffffff);
          padding: 40px 20px;
        }

        .hero h1 {
          font-size: 3rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 20px;
        }

        .subtitle {
          font-size: 1.25rem;
          color: #64748b;
          max-width: 600px;
          margin: 0 auto 40px;
          line-height: 1.6;
        }

        .hero-actions {
          display: flex;
          gap: 15px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.2s;
        }

        .btn-primary {
          background: #2563eb;
          color: white;
        }

        .btn-primary:hover {
          background: #1d4ed8;
        }

        .btn-secondary {
          background: #059669;
          color: white;
        }

        .btn-secondary:hover {
          background: #047857;
        }

        .btn-outline {
          background: transparent;
          color: #2563eb;
          border: 2px solid #2563eb;
        }

        .btn-outline:hover {
          background: #eff6ff;
        }

        .btn-large {
          padding: 16px 32px;
          font-size: 1.125rem;
        }

        /* Stats */
        .stats {
          padding: 60px 20px;
          background: #ffffff;
        }

        .stats .container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 30px;
        }

        .stat-box {
          text-align: center;
          padding: 30px;
          background: #f8fafc;
          border-radius: 12px;
        }

        .stat-box svg {
          color: #2563eb;
          margin-bottom: 10px;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 5px;
        }

        .stat-label {
          color: #64748b;
          font-size: 0.95rem;
        }

        /* Features */
        .features {
          padding: 80px 20px;
          background: #ffffff;
        }

        .features h2 {
          text-align: center;
          font-size: 2.5rem;
          color: #1e293b;
          margin-bottom: 20px;
          font-weight: 700;
        }

        .features-subtitle {
          text-align: center;
          color: #64748b;
          font-size: 1.1rem;
          max-width: 600px;
          margin: 0 auto 60px;
          line-height: 1.6;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 40px;
          max-width: 1000px;
          margin: 0 auto;
        }

        .feature-box {
          background: #f8fafc;
          padding: 40px 30px;
          border-radius: 16px;
          text-align: left;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .feature-box:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          border-color: #cbd5e1;
        }

        .feature-icon {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .feature-box h3 {
          font-size: 1.35rem;
          color: #1e293b;
          margin: 0 0 12px;
          font-weight: 600;
        }

        .feature-box p {
          color: #64748b;
          line-height: 1.7;
          margin: 0;
          font-size: 1rem;
        }

        /* Weather */
        .weather {
          padding: 80px 20px;
          background: #f8fafc;
        }

        .weather h2 {
          text-align: center;
          font-size: 2.5rem;
          color: #1e293b;
          margin-bottom: 20px;
          font-weight: 700;
        }

        .weather-subtitle {
          text-align: center;
          color: #64748b;
          font-size: 1.1rem;
          max-width: 600px;
          margin: 0 auto 50px;
          line-height: 1.6;
        }

        /* CTA */
        .cta {
          padding: 100px 20px;
          text-align: center;
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          color: #ffffff;
          position: relative;
          overflow: hidden;
        }

        .cta::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%),
                      radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 0%, transparent 50%);
          pointer-events: none;
        }

        .cta-content {
          position: relative;
          z-index: 1;
          max-width: 800px;
          margin: 0 auto;
        }

        .cta h2 {
          font-size: 2.75rem;
          margin-bottom: 20px;
          font-weight: 700;
          line-height: 1.2;
        }

        .cta p {
          font-size: 1.2rem;
          margin-bottom: 40px;
          color: rgba(255,255,255,0.95);
          line-height: 1.7;
          max-width: 700px;
          margin-left: auto;
          margin-right: auto;
        }

        .cta-actions {
          display: flex;
          gap: 15px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .cta .btn-outline {
          background: transparent;
          color: #ffffff;
          border: 2px solid rgba(255,255,255,0.8);
        }

        .cta .btn-outline:hover {
          background: rgba(255,255,255,0.15);
          border-color: #ffffff;
        }

        .cta .btn-primary {
          background: #ffffff;
          color: #2563eb;
          border: 2px solid #ffffff;
        }

        .cta .btn-primary:hover {
          background: rgba(255,255,255,0.95);
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }

        /* Responsive */
        @media (max-width: 768px) {
          .hero h1 {
            font-size: 2rem;
          }

          .subtitle {
            font-size: 1.125rem;
          }

          .stats .container {
            grid-template-columns: repeat(2, 1fr);
          }

          .feature-grid {
            grid-template-columns: 1fr;
          }

          .hero-actions {
            flex-direction: column;
            align-items: center;
          }

          .btn {
            width: 100%;
            max-width: 300px;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}

export default Home;
