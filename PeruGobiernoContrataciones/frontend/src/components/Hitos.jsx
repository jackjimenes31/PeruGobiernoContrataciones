import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

export default function Hitos() {
    const { hitos, licitaciones, registrarHito, completarHito, txPending } = useApp();
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ licitacionId: '', descripcion: '', monto: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await registrarHito(form.licitacionId, form.descripcion, form.monto);
        setForm({ licitacionId: '', descripcion: '', monto: '' });
        setModalOpen(false);
    };

    return (
        <div>
            <div className="section-header">
                <h2>🎯 Hitos de Proyecto</h2>
                <p>Progreso validado por sensores IoT con datos de telemetría</p>
            </div>
            <button className="action-btn" onClick={() => setModalOpen(true)} disabled={txPending}>
                🎯 Registrar Hito
            </button>

            <div className="cards-grid" style={{ marginTop: '1rem' }}>
                {hitos.map(h => (
                    <div key={h.id} className="glass-card">
                        <div className="card-header">
                            <h3>🎯 Hito #{h.id}</h3>
                            <span className={`badge ${h.completado ? 'badge-finished' : h.validadoIoT ? 'badge-awarded' : 'badge-pending'}`}>
                                {h.completado ? 'Completado' : h.validadoIoT ? 'Validado' : 'Pendiente'}
                            </span>
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.8rem' }}>{h.descripcion}</p>
                        <div className="detail-row"><span className="label">Licitación</span><span className="value">#{h.licitacionId}</span></div>
                        <div className="detail-row"><span className="label">Monto</span><span className="value cyan">{h.monto} ETH</span></div>
                        <div style={{ margin: '0.5rem 0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Progreso</span>
                                <span style={{ fontWeight: 600 }}>{h.progreso}%</span>
                            </div>
                            <div className="progress-bar"><div className="progress-fill" style={{ width: `${h.progreso}%` }}></div></div>
                        </div>
                        <div className="detail-row">
                            <span className="label">IoT Validado</span>
                            <span className="value">{h.validadoIoT ? <span style={{ color: 'var(--green)' }}>✓ Sí</span> : <span style={{ color: 'var(--yellow)' }}>⏳ Pendiente</span>}</span>
                        </div>
                        <div className="detail-row"><span className="label">GPS</span><span className="value mono" style={{ fontSize: '0.75rem' }}>{h.sensoresGPS}</span></div>
                        <div className="detail-row"><span className="label">Tierra Movida</span><span className="value">{h.tierraMovida}</span></div>
                        {!h.completado && (
                            <button className="action-btn small" onClick={() => completarHito(h.id)} disabled={txPending} style={{ marginTop: '0.8rem', width: '100%' }}>
                                {txPending ? '⏳...' : '✅ Completar Hito (Validar IoT)'}
                            </button>
                        )}
                    </div>
                ))}
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="🎯 Registrar Nuevo Hito">
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-group">
                        <label>Licitación</label>
                        <select value={form.licitacionId} onChange={e => setForm({ ...form, licitacionId: e.target.value })} required>
                            <option value="">Seleccionar licitación...</option>
                            {licitaciones.filter(l => l.estado === 'Adjudicada').map(l => (
                                <option key={l.id} value={l.id}>#{l.id} — {l.titulo}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Descripción del Hito</label>
                        <input type="text" placeholder="Ej: Fase 1: Excavación completada" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Monto del Hito (ETH)</label>
                        <input type="number" step="0.01" placeholder="10.0" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} required />
                    </div>
                    <button type="submit" className="submit-btn" disabled={txPending}>
                        {txPending ? '⏳ Procesando...' : '🚀 Registrar en Blockchain'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
