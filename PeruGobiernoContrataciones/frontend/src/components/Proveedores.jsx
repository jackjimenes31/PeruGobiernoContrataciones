import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

export default function Proveedores() {
    const { proveedores, registrarProveedor, txPending } = useApp();
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ address: '', nombre: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.address || !form.nombre) return;
        await registrarProveedor(form.address, form.nombre);
        setForm({ address: '', nombre: '' });
        setModalOpen(false);
    };

    return (
        <div>
            <div className="section-header">
                <h2>🏢 Proveedores Registrados</h2>
                <p>Whitelist validada por oráculos de software (SIAF, SEACE, SUNAT)</p>
            </div>
            <button className="action-btn" onClick={() => setModalOpen(true)} disabled={txPending}>
                👤 Registrar Proveedor
            </button>

            <div className="table-wrapper" style={{ marginTop: '1rem' }}>
                <table className="data-table">
                    <thead>
                        <tr><th>Dirección</th><th>Empresa</th><th>SIAF</th><th>SEACE</th><th>SUNAT</th><th>Estado</th><th>Registro</th></tr>
                    </thead>
                    <tbody>
                        {proveedores.map((p, i) => (
                            <tr key={i}>
                                <td className="mono">{p.address.substring(0, 6)}...{p.address.substring(38)}</td>
                                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.nombre}</td>
                                <td><span className={`check-item ${p.siaf ? 'pass' : 'fail'}`}>{p.siaf ? '✓' : '✗'} SIAF</span></td>
                                <td><span className={`check-item ${p.seace ? 'pass' : 'fail'}`}>{p.seace ? '✓' : '✗'} SEACE</span></td>
                                <td><span className={`check-item ${p.sunat ? 'pass' : 'fail'}`}>{p.sunat ? '✓' : '✗'} SUNAT</span></td>
                                <td><span className={`badge ${p.activo ? 'badge-active' : 'badge-rejected'}`}>{p.activo ? 'Activo' : 'Inactivo'}</span></td>
                                <td>{p.fechaRegistro}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="👤 Registrar Nuevo Proveedor">
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-group">
                        <label>Dirección Ethereum</label>
                        <input type="text" placeholder="0x..." value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Nombre de Empresa</label>
                        <input type="text" placeholder="Ej: Constructora Andes SAC" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
                    </div>
                    <div className="oracle-validation-preview">
                        <h4>🔮 Validación por Oráculo de Software</h4>
                        <div className="validation-checks">
                            <span className="check-item pass">✓ SIAF — Disponibilidad presupuestal</span>
                            <span className="check-item pass">✓ SEACE — Capacidad legal</span>
                            <span className="check-item pass">✓ SUNAT — Cumplimiento tributario</span>
                        </div>
                    </div>
                    <button type="submit" className="submit-btn" disabled={txPending}>
                        {txPending ? '⏳ Validando con oráculos...' : '🚀 Registrar en Blockchain'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
