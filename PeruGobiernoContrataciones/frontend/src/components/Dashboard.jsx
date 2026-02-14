import { useApp } from '../context/AppContext';

export default function Dashboard() {
    const { licitaciones, proveedores, propuestas, hitos, pagos, eventos } = useApp();
    const totalPresupuesto = licitaciones.reduce((s, l) => s + parseFloat(l.presupuesto), 0);
    const pagosRealizados = pagos.filter(p => p.estado === 'Pagado').length;

    const stats = [
        { icon: '📋', value: licitaciones.length, label: 'Licitaciones', change: `${licitaciones.filter(l => l.estado === 'Abierta').length} abiertas` },
        { icon: '🏢', value: proveedores.length, label: 'Proveedores', change: `${proveedores.filter(p => p.activo).length} activos` },
        { icon: '📑', value: propuestas.length, label: 'Propuestas', change: `${propuestas.filter(p => p.estado === 'En evaluación').length} en evaluación` },
        { icon: '🎯', value: hitos.length, label: 'Hitos', change: `${hitos.filter(h => h.completado).length} completados` },
        { icon: '💰', value: `${totalPresupuesto.toFixed(0)} ETH`, label: 'Presupuesto Total', change: `≈ S/ ${(totalPresupuesto * 18500).toLocaleString()}` },
        { icon: '✅', value: pagosRealizados, label: 'Pagos Realizados', change: `${pagos.length - pagosRealizados} pendientes` },
    ];

    const recentEvents = eventos.slice(0, 4);

    return (
        <div>
            <div className="section-header">
                <h2>📊 Dashboard General</h2>
                <p>Vista general del sistema de contrataciones públicas en blockchain</p>
            </div>
            <div className="stats-grid">
                {stats.map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon">{s.icon}</div>
                        <div className="stat-value">{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                        <div className="stat-change">↑ {s.change}</div>
                    </div>
                ))}
            </div>

            <div className="glass-card" style={{ marginTop: '1.5rem' }}>
                <div className="card-header"><h3>🏗️ Arquitectura del Sistema</h3></div>
                <div className="arch-grid">
                    {[
                        { icon: '🖥️', title: 'Frontend dApp', sub: 'React + Ethers.js', color: 'cyan' },
                        { icon: '⛓️', title: 'Blockchain Ethereum', sub: 'LicitacionPublica.sol', color: 'blue' },
                        { icon: '🔮', title: 'Sistema de Oráculos', sub: 'Software • Hardware • Humano • Salida', color: 'purple' },
                        { icon: '🔐', title: 'Smart Contract', sub: 'Solidity 0.8.20', color: 'green' },
                    ].map((a, i) => (
                        <div key={i} className={`arch-item arch-${a.color}`}>
                            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{a.icon}</div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{a.title}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{a.sub}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="glass-card" style={{ marginTop: '1rem' }}>
                <div className="card-header"><h3>⚡ Actividad Reciente</h3></div>
                <div className="activity-feed">
                    {recentEvents.map((e, i) => (
                        <div key={i} className="activity-item">
                            <span className={`event-dot ${e.color}`}></span>
                            <div>
                                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{e.tipo}</span>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{e.descripcion} — {e.timestamp}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
