export const initialLicitaciones = [
    { id: 1, titulo: "Construcción de Puente en Lima", descripcion: "Puente vehicular de 500m en Av. Principal", presupuesto: "50.0", estado: "Adjudicada", fechaCreacion: "2026-01-15", fechaCierre: "2026-02-14", numPropuestas: 5, ganador: "0x7a2F...B3c1" },
    { id: 2, titulo: "Carretera Panamericana Sur Ica-Nazca", descripcion: "Pavimentación de 145km de carretera nacional", presupuesto: "150.0", estado: "Abierta", fechaCreacion: "2026-02-01", fechaCierre: "2026-03-03", numPropuestas: 3, ganador: null },
    { id: 3, titulo: "Hospital Regional de Arequipa", descripcion: "Ampliación del Hospital Goyeneche - 200 camas", presupuesto: "85.0", estado: "Abierta", fechaCreacion: "2026-02-05", fechaCierre: "2026-03-07", numPropuestas: 7, ganador: null },
    { id: 4, titulo: "Red de Agua Potable Cusco", descripcion: "Sistema de distribución para 50,000 habitantes", presupuesto: "35.0", estado: "Cerrada", fechaCreacion: "2025-12-01", fechaCierre: "2025-12-31", numPropuestas: 4, ganador: null },
    { id: 5, titulo: "Escuela Nacional de Puno", descripcion: "3 pabellones educativos + laboratorio", presupuesto: "12.5", estado: "Finalizada", fechaCreacion: "2025-10-01", fechaCierre: "2025-10-31", numPropuestas: 6, ganador: "0x3eD2...A9f0" },
];

export const initialProveedores = [
    { address: "0x7a2F3c9D8e1B4a5F6d7C8b9A0e1D2c3B4a5F6d7C", nombre: "Constructora Andes SAC", siaf: true, seace: true, sunat: true, activo: true, fechaRegistro: "2025-11-01" },
    { address: "0x3eD24f8A1b9C0d2E3f4A5b6C7d8E9f0A1b2C3d4E", nombre: "Ingeniería Pacífico EIRL", siaf: true, seace: true, sunat: true, activo: true, fechaRegistro: "2025-11-15" },
    { address: "0x9Fb38c2D1e0A4b5C6d7E8f9A0b1C2d3E4f5A6b7C", nombre: "Infraestructura Nacional SRL", siaf: true, seace: true, sunat: false, activo: false, fechaRegistro: "2025-12-01" },
    { address: "0x5cA47d6E2f1B3a4C5d6E7f8A9b0C1d2E3f4A5b6C", nombre: "Obras Públicas del Perú SA", siaf: true, seace: true, sunat: true, activo: true, fechaRegistro: "2026-01-10" },
];

export const initialPropuestas = [
    { id: 1, licitacionId: 1, proveedor: "0x7a2F...B3c1", empresa: "Constructora Andes SAC", monto: "45.0", hashIPFS: "QmXYZ123abc456def789ghi012jkl345mno678pqr901stu", tiempoDias: 120, estado: "Ganadora", fechaPresentacion: "2026-01-20" },
    { id: 2, licitacionId: 1, proveedor: "0x3eD2...A9f0", empresa: "Ingeniería Pacífico EIRL", monto: "48.5", hashIPFS: "QmABC789xyz123def456ghi789jkl012mno345pqr678stu", tiempoDias: 90, estado: "Rechazada", fechaPresentacion: "2026-01-22" },
    { id: 3, licitacionId: 2, proveedor: "0x5cA4...5b6C", empresa: "Obras Públicas del Perú SA", monto: "140.0", hashIPFS: "QmDEF456abc789xyz012def345ghi678jkl901mno234pqr", tiempoDias: 365, estado: "En evaluación", fechaPresentacion: "2026-02-10" },
];

export const initialHitos = [
    { id: 1, licitacionId: 1, descripcion: "Fase 1: Excavación completada", monto: "10.0", progreso: 100, validadoIoT: true, completado: true, sensoresGPS: "Lat -12.0464, Lon -77.0428", tierraMovida: "15,000 m³" },
    { id: 2, licitacionId: 1, descripcion: "Fase 2: Cimentación del puente", monto: "15.0", progreso: 75, validadoIoT: true, completado: false, sensoresGPS: "Lat -12.0464, Lon -77.0428", tierraMovida: "8,200 m³" },
    { id: 3, licitacionId: 1, descripcion: "Fase 3: Estructura metálica", monto: "12.0", progreso: 20, validadoIoT: false, completado: false, sensoresGPS: "Pendiente", tierraMovida: "N/A" },
];

export const initialPagos = [
    { id: 1, licitacionId: 1, hito: 1, monto: "10.0", montoFiat: "S/ 185,000", tasaCambio: "1 ETH = S/ 18,500", estado: "Pagado", fecha: "2026-01-28", txHash: "0xabc123def456789abc123def456789abc123def456789abc123def456789abcd", banco: "Banco de la Nación" },
    { id: 2, licitacionId: 1, hito: 2, monto: "15.0", montoFiat: "S/ 277,500", tasaCambio: "1 ETH = S/ 18,500", estado: "Pendiente", fecha: null, txHash: null, banco: "Banco de la Nación" },
];

export const initialEventos = [
    { tipo: "LicitacionCreada", descripcion: "Construcción de Puente en Lima", bloque: 18542310, timestamp: "2026-01-15 10:23:45", txHash: "0x1a2b3c4d5e6f...", color: "cyan" },
    { tipo: "ProveedorRegistrado", descripcion: "Constructora Andes SAC registrado", bloque: 18542450, timestamp: "2026-01-15 14:15:30", txHash: "0x7g8h9i0j1k2l...", color: "blue" },
    { tipo: "PropuestaPresentada", descripcion: "Propuesta #1 en Licitación #1 — 45 ETH", bloque: 18543800, timestamp: "2026-01-20 09:45:12", txHash: "0x3m4n5o6p7q8r...", color: "purple" },
    { tipo: "LicitacionAdjudicada", descripcion: "Licitación #1 → Constructora Andes SAC", bloque: 18545200, timestamp: "2026-01-25 16:30:00", txHash: "0x9s0t1u2v3w4x...", color: "green" },
    { tipo: "HitoCompletado", descripcion: "Hito #1: Excavación — Validado por IoT", bloque: 18547600, timestamp: "2026-01-28 11:20:33", txHash: "0x5y6z7a8b9c0d...", color: "yellow" },
    { tipo: "PagoLiberado", descripcion: "10 ETH → S/ 185,000 — Banco de la Nación", bloque: 18547650, timestamp: "2026-01-28 11:45:18", txHash: "0x1e2f3g4h5i6j...", color: "green" },
];

export function generateTxHash() {
    const chars = '0123456789abcdef';
    let hash = '0x';
    for (let i = 0; i < 64; i++) hash += chars[Math.floor(Math.random() * 16)];
    return hash;
}

export function generateBlockNumber() {
    return 18550000 + Math.floor(Math.random() * 10000);
}

export function getCurrentTimestamp() {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 19);
}
