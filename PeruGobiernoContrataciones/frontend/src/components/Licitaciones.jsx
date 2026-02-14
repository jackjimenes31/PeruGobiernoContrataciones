import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

function Badge({ estado }) {
    const map = { Abierta: 'open', Cerrada: 'closed', Adjudicada: 'awarded', Finalizada: 'finished' };
    return <span className={`badge badge-${map[estado] || 'pending'}`}>{estado}</span>;
}

export default function Licitaciones() {
    const { licitaciones, crearLicitacion, txPending } = useApp();
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ titulo: '', descripcion: '', presupuesto: '', dias: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.titulo || !form.presupuesto || !form.dias) return;
        await crearLicitacion(form.titulo, form.descripcion, form.presupuesto, form.dias);
        setForm({ titulo: '', descripcion: '', presupuesto: '', dias: '' });
        setModalOpen(false);
    };

    return (
        <div>
            <div className="section-header">
                <h2>📋 Licitaciones Públicas</h2>
                <p>Gestión de procesos de licitación con estados y presupuestos en blockchain</p>
            </div>
            <button className="action-btn" onClick={() => setModalOpen(true)} disabled={txPending}>
                ➕ Crear Licitación
            </button>

            <div className="cards-grid" style={{ marginTop: '1rem' }}>
                {licitaciones.map(l => (
                    <div key={l.id} className="glass-card">
                        <div className="card-header">
                            <h3>📋 #{l.id} — {l.titulo}</h3>
                            <Badge estado={l.estado} />
                        </div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>{l.descripcion}</p>
                        <div className="detail-row"><span className="label">Presupuesto</span><span className="value cyan">{l.presupuesto} ETH</span></div>
                        <div className="detail-row"><span className="label">Creación</span><span className="value">{l.fechaCreacion}</span></div>
                        <div className="detail-row"><span className="label">Cierre</span><span className="value">{l.fechaCierre}</span></div>
                        <div className="detail-row"><span className="label">Propuestas</span><span className="value">{l.numPropuestas}</span></div>
                        {l.ganador && <div className="detail-row"><span className="label">Ganador</span><span className="value mono">{l.ganador}</span></div>}
                    </div>
                ))}
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="➕ Crear Nueva Licitación">
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-group">
                        <label>Título</label>
                        <input type="text" placeholder="Ej: Construcción de Puente en Lima" value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Descripción</label>
                        <textarea placeholder="Descripción detallada del proyecto..." value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} rows={3} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Presupuesto (ETH)</label>
                            <input type="number" step="0.01" placeholder="50.0" value={form.presupuesto} onChange={e => setForm({ ...form, presupuesto: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Días hasta cierre</label>
                            <input type="number" placeholder="30" value={form.dias} onChange={e => setForm({ ...form, dias: e.target.value })} required />
                        </div>
                    </div>
                    <button type="submit" className="submit-btn" disabled={txPending}>
                        {txPending ? '⏳ Procesando...' : '🚀 Enviar a Blockchain'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
