import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Dashboard from './components/Dashboard';
import Licitaciones from './components/Licitaciones';
import Proveedores from './components/Proveedores';
import Propuestas from './components/Propuestas';
import Hitos from './components/Hitos';
import Pagos from './components/Pagos';
import Eventos from './components/Eventos';
import Oraculos from './components/Oraculos';
import Toast from './components/Toast';
import './App.css';

const navItems = [
  { id: 'home', label: 'Inicio' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'licitaciones', label: 'Licitaciones' },
  { id: 'proveedores', label: 'Proveedores' },
  { id: 'propuestas', label: 'Propuestas' },
  { id: 'hitos', label: 'Hitos' },
  { id: 'pagos', label: 'Pagos' },
  { id: 'eventos', label: 'Auditoría' },
  { id: 'oraculos', label: 'Oráculos' },
];

const pageComponents = {
  dashboard: Dashboard, licitaciones: Licitaciones, proveedores: Proveedores,
  propuestas: Propuestas, hitos: Hitos, pagos: Pagos, eventos: Eventos, oraculos: Oraculos,
};

function HeroSection({ onNavigate }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <div className="hero-text">
          <h1>
            CONSTRUYENDO EL<br />
            <span className="highlight">FUTURO DESCENTRALIZADO</span>
          </h1>
          <p className="hero-subtitle">
            Empoderando la Gestión Pública del Perú con Tecnología Blockchain de Próxima Generación
          </p>
          <button className="hero-btn" onClick={() => onNavigate('dashboard')}>
            EXPLORAR PLATAFORMA
          </button>
        </div>
        <div className="hero-visual">
          <div className="cube-wrapper">
            <div className="cube-glow"></div>
            <div className="cube">
              <div className="cube-face"></div>
              <div className="cube-face"></div>
              <div className="cube-face"></div>
              <div className="cube-face"></div>
              <div className="cube-face"></div>
              <div className="cube-face"></div>
            </div>
            <div className="cube-particles">
              <div className="cube-particle"></div>
              <div className="cube-particle"></div>
              <div className="cube-particle"></div>
              <div className="cube-particle"></div>
              <div className="cube-particle"></div>
              <div className="cube-particle"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="features-section">
        <h2 className="section-title">Pilares del <span className="orange">Sistema</span></h2>
        <div className="features-grid">
          {[
            { title: 'Transparencia', desc: 'Trazabilidad completa de cada sol invertido en contrataciones públicas' },
            { title: 'Innovación', desc: 'Smart contracts y oráculos automatizando procesos gubernamentales' },
            { title: 'Seguridad', desc: 'Registros inmutables y a prueba de fraude en la blockchain de Ethereum' },
            { title: 'Eficiencia', desc: 'Pagos automatizados con conversión Token→Fiat vía oráculo de salida' },
          ].map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-card-visual">
                <div className="feature-mini-cube"></div>
              </div>
              <div className="feature-card-body">
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Casos de Éxito */}
      <div className="cases-section">
        <h2 className="section-title">Casos de <span className="orange">Éxito</span></h2>
        <div className="cases-grid">
          {[
            { title: 'Puente Vehicular Lima', budget: '50 ETH', status: 'En ejecución', progress: 65, desc: 'Puente de 500m en Av. Principal — Fase de cimentación completada' },
            { title: 'Carretera Ica-Nazca', budget: '150 ETH', status: 'Abierta', progress: 10, desc: '145km de pavimentación nacional — Recibiendo propuestas activamente' },
            { title: 'Hospital Arequipa', budget: '85 ETH', status: 'Abierta', progress: 5, desc: 'Ampliación del Hospital Goyeneche — 200 camas adicionales' },
          ].map((c, i) => (
            <div key={i} className="case-card">
              <div className="case-header">
                <h3>{c.title}</h3>
                <span className="case-badge">{c.status}</span>
              </div>
              <p>{c.desc}</p>
              <div className="case-budget">{c.budget}</div>
              <div className="case-progress">
                <div className="case-progress-bar">
                  <div className="case-progress-fill" style={{ width: `${c.progress}%` }}></div>
                </div>
                <span>{c.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Arquitectura */}
      <div className="arch-section">
        <h2 className="section-title">Arquitectura del <span className="orange">Sistema</span></h2>
        <div className="arch-cards">
          {[
            { icon: '🖥️', title: 'Frontend dApp', desc: 'React + Ethers.js' },
            { icon: '⛓️', title: 'Blockchain', desc: 'Ethereum Network' },
            { icon: '🔮', title: 'Oráculos', desc: '4 tipos de validación' },
            { icon: '🔐', title: 'Smart Contract', desc: 'Solidity 0.8.20' },
          ].map((a, i) => (
            <div key={i} className="arch-card">
              <div className="arch-icon">{a.icon}</div>
              <h4>{a.title}</h4>
              <p>{a.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="cta-section">
        <h2>¿Listo para <span style={{ color: 'var(--orange)' }}>explorar</span>?</h2>
        <p>Conecta tu wallet y simula operaciones blockchain en tiempo real</p>
        <div className="cta-buttons">
          <button className="hero-btn" onClick={() => onNavigate('dashboard')}>
            IR AL DASHBOARD →
          </button>
          <button className="hero-btn outline" onClick={() => onNavigate('licitaciones')}>
            VER LICITACIONES
          </button>
        </div>
      </div>

      <footer className="footer">
        <p>🏛️ Perú Procure DApp — Sistema Blockchain para Contrataciones del Estado</p>
        <p>UNMSM — Finanzas de la Gestión — Ciclo Verano 2026-0</p>
      </footer>
    </section>
  );
}

function AppInner() {
  const [page, setPage] = useState('home');
  const { toasts } = useApp();
  const PageComponent = pageComponents[page];

  return (
    <>
      {/* Background effects */}
      <div className="network-bg"></div>
      <div className="grid-lines"></div>

      <div className="app-container">
        {/* NAV */}
        <nav className="topnav">
          <div className="topnav-inner">
            <div className="topnav-logo" onClick={() => setPage('home')}>
              <div className="logo-diamond">⬡</div>
              <span>Perú Procure DApp</span>
            </div>
            <div className="topnav-links">
              {navItems.map(n => (
                <button key={n.id} className={`nav-link ${page === n.id ? 'active' : ''}`} onClick={() => setPage(n.id)}>
                  {n.label}
                </button>
              ))}
            </div>
            <WalletButton />
          </div>
        </nav>

        {/* CONTENT */}
        <div className="page-content" key={page}>
          {page === 'home' ? (
            <HeroSection onNavigate={setPage} />
          ) : (
            <main className="main-module">
              <button className="back-btn" onClick={() => setPage('home')}>← Volver al Inicio</button>
              <PageComponent />
            </main>
          )}
        </div>
      </div>
      <Toast toasts={toasts} />
    </>
  );
}

function WalletButton() {
  const { wallet, connectWallet } = useApp();
  const shortAddr = wallet.address ? `${wallet.address.substring(0, 6)}...${wallet.address.substring(38)}` : '';
  return (
    <button className={`wallet-btn ${wallet.connected ? 'connected' : ''}`} onClick={connectWallet}>
      {wallet.connected ? (
        <>
          <span className="wallet-dot">●</span>
          <span className="wallet-addr">{shortAddr}</span>
        </>
      ) : (
        '🦊 Conectar MetaMask'
      )}
    </button>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
