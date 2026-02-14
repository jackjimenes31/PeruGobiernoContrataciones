import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

export default function Pagos() {
    const { pagos, hitos, licitaciones, liberarPago, txPending } = useApp();
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ licitacionId: '', hitoId: '', monto: '' });

    const completedHitos = hitos.filter(h => h.completado);

    const handleSubmit = async (e) => {
        e.preventDefault();
        await liberarPago(form.licitacionId, form.hitoId, form.monto);
        setForm({ licitacionId: '', hitoId: '', monto: '' });
        setModalOpen(false);
    };

    return (
        <div>
            <div className="section-header">
                <h2>💰 Pagos</h2>
                <p>Liberación automática con conversión Token (ETH) → Fiat (PEN) vía Oráculo de Salida</p>
            </div>
            <button className="action-btn" onClick={() => setModalOpen(true)} disabled={txPending}>
                💸 Liberar Pago
            </button>

            <div className="cards-grid" style={{ marginTop: '1rem' }}>
                {pagos.map(p => (
                    <div key={p.id} className="glass-card">
                        <div className="card-header">
                            <h3>💰 Pago #{p.id}</h3>
                            <span className={`badge ${p.estado === 'Pagado' ? 'badge-paid' : 'badge-pending'}`}>{p.estado}</span>
                        </div>
                        <div className="detail-row"><span className="label">Licitación</span><span className="value">#{p.licitacionId} — Hito #{p.hito}</span></div>
                        <div className="conversion-box">
                            <div style={{ textAlign: 'center', fontSize: '1.4rem', fontWeight: 800, color: 'var(--cyan)' }}>{p.monto} ETH</div>
                            <div className="conversion-arrow">⟱</div>
                            <div style={{ textAlign: 'center', fontSize: '1.4rem', fontWeight: 800, color: 'var(--green)' }}>{p.montoFiat}</div>
                            <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px' }}>{p.tasaCambio}</div>
                        </div>
                        <div className="detail-row"><span className="label">Banco</span><span className="value">{p.banco}</span></div>
                        {p.fecha && <div className="detail-row"><span className="label">Fecha</span><span className="value">{p.fecha}</span></div>}
                        {p.txHash && <div className="detail-row"><span className="label">Tx Hash</span><span className="value mono" style={{ fontSize: '0.7rem', wordBreak: 'break-all' }}>{p.txHash.substring(0, 24)}...</span></div>}
                    </div>
                ))}
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="💸 Liberar Pago">
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-group">
                        <label>Licitación</label>
                        <select value={form.licitacionId} onChange={e => setForm({ ...form, licitacionId: e.target.value })} required>
                            <option value="">Seleccionar...</option>
                            {licitaciones.filter(l => l.estado === 'Adjudicada').map(l => (
                                <option key={l.id} value={l.id}>#{l.id} — {l.titulo}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Hito Completado</label>
                        <select value={form.hitoId} onChange={e => { const h = completedHitos.find(x => x.id === parseInt(e.target.value)); setForm({ ...form, hitoId: e.target.value, monto: h ? h.monto : '' }); }} required>
                            <option value="">Seleccionar hito...</option>
                            {completedHitos.map(h => (
                                <option key={h.id} value={h.id}>Hito #{h.id} — {h.descripcion} ({h.monto} ETH)</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Monto (ETH)</label>
                        <input type="number" step="0.01" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} required readOnly={!!form.hitoId} />
                        {form.monto && <p style={{ fontSize: '0.78rem', color: 'var(--green)', marginTop: '4px' }}>≈ S/ {(parseFloat(form.monto) * 18500).toLocaleString()} PEN</p>}
                    </div>
                    <button type="submit" className="submit-btn" disabled={txPending}>
                        {txPending ? '⏳ Liberando pago...' : '🚀 Liberar Pago via Oráculo de Salida'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
