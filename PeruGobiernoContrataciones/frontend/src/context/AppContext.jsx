import { createContext, useContext, useState, useCallback } from 'react';
import {
    initialLicitaciones, initialProveedores, initialPropuestas,
    initialHitos, initialPagos, initialEventos,
    generateTxHash, generateBlockNumber, getCurrentTimestamp
} from '../data/mockData';

const AppContext = createContext();

export function AppProvider({ children }) {
    const [licitaciones, setLicitaciones] = useState(initialLicitaciones);
    const [proveedores, setProveedores] = useState(initialProveedores);
    const [propuestas, setPropuestas] = useState(initialPropuestas);
    const [hitos, setHitos] = useState(initialHitos);
    const [pagos, setPagos] = useState(initialPagos);
    const [eventos, setEventos] = useState(initialEventos);
    const [wallet, setWallet] = useState({ connected: false, address: null, balance: null, network: null });
    const [toasts, setToasts] = useState([]);
    const [txPending, setTxPending] = useState(false);

    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    }, []);

    const addEvento = useCallback((tipo, descripcion, color) => {
        setEventos(prev => [{
            tipo, descripcion, color,
            bloque: generateBlockNumber(),
            timestamp: getCurrentTimestamp(),
            txHash: generateTxHash().substring(0, 18) + '...'
        }, ...prev]);
    }, []);

    const simulateTx = useCallback(async (action, successMsg, eventType, eventDesc, eventColor) => {
        setTxPending(true);
        addToast('⏳ Enviando transacción a la blockchain...', 'info');
        await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500));
        action();
        addEvento(eventType, eventDesc, eventColor);
        setTxPending(false);
        addToast(`✅ ${successMsg}`, 'success');
        const txHash = generateTxHash();
        addToast(`🔗 Tx: ${txHash.substring(0, 22)}...`, 'info');
        return txHash;
    }, [addToast, addEvento]);

    // === ACTIONS ===
    const connectWallet = async () => {
        if (wallet.connected) {
            setWallet({ connected: false, address: null, balance: null, network: null });
            addToast('Wallet desconectada', 'info');
            return;
        }
        if (typeof window.ethereum !== 'undefined') {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                const addr = accounts[0];
                // Get balance via raw RPC
                const balHex = await window.ethereum.request({ method: 'eth_getBalance', params: [addr, 'latest'] });
                const balWei = BigInt(balHex);
                const balEth = Number(balWei) / 1e18;
                const chainHex = await window.ethereum.request({ method: 'eth_chainId' });
                const chainId = parseInt(chainHex, 16);
                const networkNames = { 1: 'Mainnet', 5: 'Goerli', 11155111: 'Sepolia', 31337: 'Hardhat' };
                setWallet({
                    connected: true, address: addr,
                    balance: balEth.toFixed(4),
                    network: networkNames[chainId] || `Chain ${chainId}`
                });
                addToast(`🦊 Wallet conectada: ${addr.substring(0, 6)}...${addr.substring(38)}`, 'success');
            } catch (err) {
                addToast('Error al conectar wallet: ' + err.message, 'error');
            }
        } else {
            addToast('MetaMask no detectado. Instala MetaMask para conectar.', 'error');
        }
    };

    const crearLicitacion = async (titulo, descripcion, presupuesto, dias) => {
        const newId = licitaciones.length + 1;
        const fechaCierre = new Date();
        fechaCierre.setDate(fechaCierre.getDate() + parseInt(dias));
        return simulateTx(
            () => setLicitaciones(prev => [...prev, {
                id: newId, titulo, descripcion, presupuesto,
                estado: 'Abierta',
                fechaCreacion: new Date().toISOString().split('T')[0],
                fechaCierre: fechaCierre.toISOString().split('T')[0],
                numPropuestas: 0, ganador: null
            }]),
            `Licitación #${newId} creada exitosamente`,
            'LicitacionCreada', `${titulo} — ${presupuesto} ETH`, 'cyan'
        );
    };

    const registrarProveedor = async (address, nombre) => {
        return simulateTx(
            () => setProveedores(prev => [...prev, {
                address, nombre, siaf: true, seace: true, sunat: true,
                activo: true, fechaRegistro: new Date().toISOString().split('T')[0]
            }]),
            `Proveedor "${nombre}" registrado`,
            'ProveedorRegistrado', `${nombre} registrado y validado`, 'blue'
        );
    };

    const presentarPropuesta = async (licitacionId, monto, hashIPFS, tiempoDias, empresa) => {
        const newId = propuestas.length + 1;
        return simulateTx(
            () => {
                setPropuestas(prev => [...prev, {
                    id: newId, licitacionId: parseInt(licitacionId), proveedor: wallet.address ? `${wallet.address.substring(0, 6)}...${wallet.address.substring(38)}` : '0xSimu...lado',
                    empresa: empresa || 'Proveedor Simulado', monto, hashIPFS, tiempoDias: parseInt(tiempoDias),
                    estado: 'En evaluación', fechaPresentacion: new Date().toISOString().split('T')[0]
                }]);
                setLicitaciones(prev => prev.map(l => l.id === parseInt(licitacionId) ? { ...l, numPropuestas: l.numPropuestas + 1 } : l));
            },
            `Propuesta #${newId} presentada`,
            'PropuestaPresentada', `Propuesta #${newId} en Licitación #${licitacionId} — ${monto} ETH`, 'purple'
        );
    };

    const adjudicarLicitacion = async (licitacionId, ganadorAddress) => {
        return simulateTx(
            () => setLicitaciones(prev => prev.map(l => l.id === parseInt(licitacionId) ? { ...l, estado: 'Adjudicada', ganador: ganadorAddress } : l)),
            `Licitación #${licitacionId} adjudicada`,
            'LicitacionAdjudicada', `Licitación #${licitacionId} → ${ganadorAddress}`, 'green'
        );
    };

    const registrarHito = async (licitacionId, descripcion, monto) => {
        const newId = hitos.length + 1;
        return simulateTx(
            () => setHitos(prev => [...prev, {
                id: newId, licitacionId: parseInt(licitacionId), descripcion, monto,
                progreso: 0, validadoIoT: false, completado: false,
                sensoresGPS: 'Pendiente', tierraMovida: 'N/A'
            }]),
            `Hito #${newId} registrado`,
            'HitoRegistrado', `Hito: ${descripcion} — ${monto} ETH`, 'yellow'
        );
    };

    const completarHito = async (hitoId) => {
        return simulateTx(
            () => setHitos(prev => prev.map(h => h.id === parseInt(hitoId) ? { ...h, progreso: 100, validadoIoT: true, completado: true, sensoresGPS: `Lat ${(-12 - Math.random() * 4).toFixed(4)}, Lon ${(-77 + Math.random() * 5).toFixed(4)}`, tierraMovida: `${Math.floor(Math.random() * 20000).toLocaleString()} m³` } : h)),
            `Hito #${hitoId} completado y validado por IoT`,
            'HitoCompletado', `Hito #${hitoId} completado — Validado por IoT`, 'yellow'
        );
    };

    const liberarPago = async (licitacionId, hitoId, monto) => {
        const newId = pagos.length + 1;
        const montoNum = parseFloat(monto);
        return simulateTx(
            () => setPagos(prev => [...prev, {
                id: newId, licitacionId: parseInt(licitacionId), hito: parseInt(hitoId),
                monto, montoFiat: `S/ ${(montoNum * 18500).toLocaleString()}`,
                tasaCambio: '1 ETH = S/ 18,500', estado: 'Pagado',
                fecha: new Date().toISOString().split('T')[0],
                txHash: generateTxHash(), banco: 'Banco de la Nación'
            }]),
            `Pago de ${monto} ETH liberado`,
            'PagoLiberado', `${monto} ETH → S/ ${(montoNum * 18500).toLocaleString()} — Banco de la Nación`, 'green'
        );
    };

    const value = {
        licitaciones, proveedores, propuestas, hitos, pagos, eventos,
        wallet, toasts, txPending,
        connectWallet, crearLicitacion, registrarProveedor, presentarPropuesta,
        adjudicarLicitacion, registrarHito, completarHito, liberarPago, addToast
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
