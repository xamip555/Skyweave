import React from 'react';
import { Code, Cpu, Cloud, Layers, Zap, Globe, Eye, Database } from 'lucide-react';

function TechStack() {
  const technologies = [
    {
      category: 'Frontend',
      icon: Code,
      color: '#2563eb',
      items: [
        { name: 'React 18', description: 'Modern hooks-based architecture' },
        { name: 'Leaflet', description: 'Interactive mapping (Free OSM)' },
        { name: 'WebXR', description: 'AR navigation overlays' },
        { name: 'Vite', description: 'Lightning-fast development' }
      ]
    },
    {
      category: 'Computer Vision',
      icon: Eye,
      color: '#7c3aed',
      items: [
        { name: 'TensorFlow.js', description: 'Client-side trail detection' },
        { name: 'OpenCV.js', description: 'Hazard identification' },
        { name: 'Image Processing', description: 'Drone imagery analysis' }
      ]
    },
    {
      category: 'Backend',
      icon: Database,
      color: '#059669',
      items: [
        { name: 'Node.js + Express', description: 'RESTful API server' },
        { name: 'MongoDB', description: 'Map data & annotations' },
        { name: 'Socket.IO', description: 'Real-time collaboration' },
        { name: 'Weather APIs', description: 'Environmental alerts' }
      ]
    },
    {
      category: 'Integration',
      icon: Zap,
      color: '#f59e0b',
      items: [
        { name: 'Drone SDKs', description: 'DJI SDK integration' },
        { name: 'OpenWeatherMap', description: 'Real-time weather data' },
        { name: 'WebSocket', description: 'Live community updates' }
      ]
    }
  ];

  return (
    <section className="tech-stack-section">
      <div className="container">
        <div className="section-header">
          <h2>Technology Stack</h2>
          <p>Built with modern web technologies for real-world impact</p>
        </div>

        <div className="tech-grid">
          {technologies.map(({ category, icon: Icon, color, items }) => (
            <div key={category} className="tech-card">
              <div className="tech-card-header">
                <div className="tech-icon" style={{ backgroundColor: `${color}15`, color }}>
                  <Icon size={32} />
                </div>
                <h3 className="tech-category">{category}</h3>
              </div>
              <div className="tech-items">
                {items.map((item) => (
                  <div key={item.name} className="tech-item">
                    <div className="tech-item-name">{item.name}</div>
                    <div className="tech-item-description">{item.description}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="tech-workflow">
          <h3>How It Works</h3>
          <div className="workflow-steps">
            <div className="workflow-step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Drone Capture</h4>
                <p>Lightweight drones capture aerial imagery of rural trails, focusing on paths and hazards</p>
              </div>
            </div>
            <div className="workflow-arrow">→</div>
            <div className="workflow-step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>CV Processing</h4>
                <p>TensorFlow.js analyzes imagery to detect trails, landmarks, and hazards with geo-coordinates</p>
              </div>
            </div>
            <div className="workflow-arrow">→</div>
            <div className="workflow-step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Map Generation</h4>
                <p>Leaflet renders dynamic maps with trails, hazards, and landmarks on web platform</p>
              </div>
            </div>
            <div className="workflow-arrow">→</div>
            <div className="workflow-step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h4>Community Input</h4>
                <p>Locals annotate cultural sites via web interface, synced in real-time with WebSockets</p>
              </div>
            </div>
            <div className="workflow-arrow">→</div>
            <div className="workflow-step">
              <div className="step-number">5</div>
              <div className="step-content">
                <h4>AR Navigation</h4>
                <p>WebXR overlays guide users through trails with real-time compass and hazard alerts</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .tech-stack-section {
          padding: var(--spacing-2xl) 0;
          background: var(--bg-primary);
        }

        .tech-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: var(--spacing-lg);
          margin-bottom: 4rem;
        }

        .tech-card {
          background: var(--bg-secondary);
          border: 2px solid var(--border-light);
          border-radius: var(--radius-lg);
          padding: var(--spacing-xl);
          transition: all 0.3s ease;
        }

        .tech-card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-xl);
          border-color: var(--primary-light);
        }

        .tech-card-header {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
          margin-bottom: var(--spacing-lg);
        }

        .tech-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .tech-category {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .tech-items {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
        }

        .tech-item {
          padding: var(--spacing-sm);
          background: var(--bg-primary);
          border-radius: var(--radius-md);
          border-left: 3px solid var(--primary-color);
        }

        .tech-item-name {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
          font-size: 0.9rem;
        }

        .tech-item-description {
          color: var(--text-secondary);
          font-size: 0.85rem;
          line-height: 1.4;
        }

        .tech-workflow {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: var(--spacing-2xl);
          border-radius: var(--radius-xl);
          color: white;
          margin-top: 3rem;
        }

        .tech-workflow h3 {
          text-align: center;
          font-size: 2rem;
          margin-bottom: var(--spacing-2xl);
        }

        .workflow-steps {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--spacing-md);
          overflow-x: auto;
          padding-bottom: var(--spacing-md);
        }

        .workflow-step {
          flex: 1;
          min-width: 200px;
          background: rgba(255,255,255,0.15);
          backdrop-filter: blur(10px);
          padding: var(--spacing-lg);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255,255,255,0.3);
          text-align: center;
        }

        .step-number {
          width: 48px;
          height: 48px;
          background: rgba(255,255,255,0.9);
          color: var(--primary-color);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0 auto var(--spacing-md) auto;
        }

        .step-content h4 {
          font-size: 1rem;
          margin-bottom: var(--spacing-sm);
          font-weight: 600;
        }

        .step-content p {
          font-size: 0.875rem;
          opacity: 0.9;
          line-height: 1.5;
          margin: 0;
        }

        .workflow-arrow {
          font-size: 2rem;
          font-weight: bold;
          flex-shrink: 0;
          opacity: 0.7;
        }

        @media (max-width: 968px) {
          .workflow-steps {
            flex-direction: column;
          }

          .workflow-arrow {
            transform: rotate(90deg);
            margin: var(--spacing-md) 0;
          }

          .workflow-step {
            width: 100%;
            min-width: unset;
          }
        }

        @media (max-width: 768px) {
          .tech-grid {
            grid-template-columns: 1fr;
          }

          .tech-workflow h3 {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </section>
  );
}

export default TechStack;
