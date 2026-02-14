export default function Oraculos() {
    const oracles = [
        {
            cls: 'software', icon: '💻', title: 'Oráculo de Software', type: 'Inbound — Entrada de datos',
            desc: 'Valida requisitos previos de proveedores consultando sistemas gubernamentales en tiempo real.',
            sources: ['🇵🇪 API SIAF', '📋 API SEACE', '🏛️ API SUNAT'],
            status: 'Operativo — 3 fuentes activas'
        },
        {
            cls: 'hardware', icon: '📡', title: 'Oráculo de Hardware', type: 'IoT — Telemetría de campo',
            desc: 'Provee datos inalterables del avance físico de obras mediante sensores y dispositivos IoT.',
            sources: ['📍 Sensores GPS', '⚖️ Básculas', '🛸 Drones', '📱 eSIMs'],
            status: 'Operativo — 12 dispositivos'
        },
        {
            cls: 'humano', icon: '👥', title: 'Oráculo Humano', type: 'Consenso — Validación multicriterio',
            desc: 'Valida aspectos cualitativos que los sensores no capturan: calidad, especificaciones y acabados.',
            sources: ['👷 Supervisores', '🔍 Auditores', '🏛️ Estado'],
            status: 'Operativo — 3 validadores'
        },
        {
            cls: 'salida', icon: '🏦', title: 'Oráculo de Salida', type: 'Outbound — Pagos y conversión',
            desc: 'Convierte tokens a moneda fiat (PEN) y ejecuta pagos bancarios tradicionales al proveedor.',
            sources: ['🏦 Bancos', '💳 Pasarelas', '🔄 Token→Fiat'],
            status: 'Operativo — Banco de la Nación'
        }
    ];

    return (
        <div>
            <div className="section-header">
                <h2>🔮 Panel de Oráculos</h2>
                <p>4 tipos de oráculos que validan datos en el sistema de contrataciones</p>
            </div>
            <div className="oracle-grid">
                {oracles.map((o, i) => (
                    <div key={i} className={`oracle-card ${o.cls}`}>
                        <div className="oracle-icon">{o.icon}</div>
                        <h3>{o.title}</h3>
                        <div className="oracle-type">{o.type}</div>
                        <p>{o.desc}</p>
                        <div className="oracle-sources">
                            {o.sources.map((s, j) => <span key={j} className="oracle-source">{s}</span>)}
                        </div>
                        <div className="oracle-status">
                            <div className="oracle-dot"></div>
                            <span>{o.status}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
