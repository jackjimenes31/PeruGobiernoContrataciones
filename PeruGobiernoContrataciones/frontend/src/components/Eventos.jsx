import { useApp } from '../context/AppContext';

export default function Eventos() {
    const { eventos } = useApp();
    return (
        <div>
            <div className="section-header">
                <h2>📜 Registro de Eventos</h2>
                <p>Log inmutable de todas las transacciones registradas en la blockchain</p>
            </div>
            <div className="table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr><th></th><th>Evento</th><th>Descripción</th><th>Bloque</th><th>Timestamp</th><th>Tx Hash</th></tr>
                    </thead>
                    <tbody>
                        {eventos.map((e, i) => (
                            <tr key={i}>
                                <td><span className={`event-dot ${e.color}`}></span></td>
                                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{e.tipo}</td>
                                <td>{e.descripcion}</td>
                                <td className="mono">{e.bloque.toLocaleString()}</td>
                                <td style={{ whiteSpace: 'nowrap' }}>{e.timestamp}</td>
                                <td className="mono">{e.txHash}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
