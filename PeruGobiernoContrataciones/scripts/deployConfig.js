/**
 * Configuración de deployment por red
 * 
 * Este archivo centraliza los parámetros de configuración
 * para diferentes redes blockchain
 */

const { ethers } = require("hardhat");

const deployConfig = {
    // Configuración para red local (desarrollo)
    localhost: {
        presupuestoInicial: ethers.parseEther("1000"), // 1000 ETH
        gasLimit: 8000000,
        proveedoresIniciales: [
            // Direcciones de prueba de Hardhat
            "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
            "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
        ],
        autoFondear: true,
        montoFondeo: ethers.parseEther("500")
    },

    // Configuración para Sepolia (testnet)
    sepolia: {
        presupuestoInicial: ethers.parseEther("100"), // 100 ETH (testnet)
        gasLimit: 5000000,
        proveedoresIniciales: [
            // Direcciones reales de proveedores en testnet
            // Reemplazar con direcciones reales cuando estén disponibles
        ],
        autoFondear: false,
        verificarEtherscan: true
    },

    // Configuración para Mainnet (PRODUCCIÓN)
    mainnet: {
        presupuestoInicial: ethers.parseEther("1000"), // 1000 ETH
        gasLimit: 3000000,
        proveedoresIniciales: [
            // IMPORTANTE: Solo agregar proveedores verificados
        ],
        autoFondear: false,
        verificarEtherscan: true,
        // Parámetros de seguridad adicionales
        requiereConfirmacionManual: true,
        tiempoEsperaConfirmaciones: 5
    }
};

/**
 * Obtener configuración para una red específica
 * @param {string} networkName - Nombre de la red
 * @returns {object} Configuración de la red
 */
function getConfig(networkName) {
    const config = deployConfig[networkName];

    if (!config) {
        throw new Error(`Configuración no encontrada para la red: ${networkName}`);
    }

    return config;
}

/**
 * Validar configuración antes del deployment
 * @param {string} networkName - Nombre de la red
 * @param {object} deployer - Cuenta deployer
 */
async function validateConfig(networkName, deployer) {
    const config = getConfig(networkName);

    console.log("\n🔍 Validando configuración...");

    // Validar balance del deployer
    const balance = await deployer.provider.getBalance(deployer.address);
    const presupuestoNecesario = config.presupuestoInicial;

    if (balance < presupuestoNecesario) {
        throw new Error(
            `Balance insuficiente. Necesitas al menos ${ethers.formatEther(presupuestoNecesario)} ETH`
        );
    }

    // Confirmar en mainnet
    if (networkName === "mainnet" && config.requiereConfirmacionManual) {
        console.log("\n⚠️  ADVERTENCIA: Estás desplegando en MAINNET");
        console.log("Este deployment usará ETH real.");
        console.log("Presiona Ctrl+C para cancelar si no estás seguro.");

        // Esperar 10 segundos para dar tiempo de cancelar
        await new Promise(resolve => setTimeout(resolve, 10000));
    }

    console.log("✓ Configuración validada correctamente");

    return config;
}

module.exports = {
    deployConfig,
    getConfig,
    validateConfig
};
