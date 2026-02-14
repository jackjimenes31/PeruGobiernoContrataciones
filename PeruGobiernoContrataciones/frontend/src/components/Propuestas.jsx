import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

export default function Propuestas() {
    const { propuestas, licitaciones, proveedores, presentarPropuesta, txPending } = useApp();
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ licitacionId: '', monto: '', hashIPFS: '', tiempoDias: '', empresa: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await presentarPropuesta(form.licitacionId, form.monto, form.hashIPFS, form.tiempoDias, form.empresa);
        setForm({ licitacionId: '', monto: '', hashIPFS: '', tiempoDias: '', empresa: '' });
        setModalOpen(false);
    };

    const badgeMap = { 'Ganadora': 'badge-validated', 'Rechazada': 'badge-rejected', 'En evaluación': 'badge-pending' };

    return (
        <div>
            <div className="section-header">
                <h2>📑 Propuestas</h2>
                <p>Ofertas con hash IPFS de documentos y seguimiento de estado</p>
            </div>
            <button className="action-btn" onClick={() => setModalOpen(true)} disabled={txPending}>
                📑 Presentar Propuesta
            </button>

            <div className="cards-grid" style={{ marginTop: '1rem' }}>
                {propuestas.map(p => (
                    <div key={p.id} className="glass-card">
                        <div className="card-header">
                            <h3>📑 Propuesta #{p.id}</h3>
                            <span className={`badge ${badgeMap[p.estado] || 'badge-pending'}`}>{p.estado}</span>
                        </div>
                        <div className="detail-row"><span className="label">Empresa</span><span className="value">{p.empresa}</span></div>
                        <div className="detail-row"><span className="label">Licitación</span><span className="value">#{p.licitacionId}</span></div>
                        <div className="detail-row"><span className="label">Monto</span><span className="value cyan">{p.monto} ETH</span></div>
                        <div className="detail-row"><span className="label">Tiempo</span><span className="value">{p.tiempoDias} días</span></div>
                        <div className="detail-row"><span className="label">Fecha</span><span className="value">{p.fechaPresentacion}</span></div>
                        <div className="ipfs-box">
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>IPFS Hash:</span><br />
                            <span className="mono" style={{ wordBreak: 'break-all', fontSize: '0.7rem' }}>{p.hashIPFS}</span>
                        </div>
                    </div>
                ))}
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="📑 Presentar Propuesta">
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-group">
                        <label>Licitación</label>
                        <select value={form.licitacionId} onChange={e => setForm({ ...form, licitacionId: e.target.value })} required>
                            <option value="">Seleccionar licitación...</option>
                            {licitaciones.filter(l => l.estado === 'Abierta').map(l => (
                                <option key={l.id} value={l.id}>#{l.id} — {l.titulo} ({l.presupuesto} ETH)</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Empresa</label>
                        <select value={form.empresa} onChange={e => setForm({ ...form, empresa: e.target.value })} required>
                            <option value="">Seleccionar proveedor...</option>
                            {proveedores.filter(p => p.activo).map((p, i) => (
                                <option key={i} value={p.nombre}>{p.nombre}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Monto Ofertado (ETH)</label>
                            <input type="number" step="0.01" placeholder="45.0" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Tiempo Estimado (días)</label>
                            <input type="number" placeholder="120" value={form.tiempoDias} onChange={e => setForm({ ...form, tiempoDias: e.target.value })} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Hash IPFS del Documento</label>
                        <input type="text" placeholder="QmXYZ123..." value={form.hashIPFS} onChange={e => setForm({ ...form, hashIPFS: e.target.value })} required />
                    </div>
                    <button type="submit" className="submit-btn" disabled={txPending}>
                        {txPending ? '⏳ Procesando...' : '🚀 Enviar Propuesta'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
