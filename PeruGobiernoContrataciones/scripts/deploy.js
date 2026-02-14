const hre = require("hardhat");
const { ethers } = require("hardhat");

/**
 * Script de deployment del contrato LicitacionPublica
 * 
 * Proceso:
 * 1. Compilación de contratos
 * 2. Deployment del contrato principal
 * 3. Verificación de deployment
 * 4. Configuración inicial (opcional)
 * 5. Verificación en Etherscan (producción)
 */
async function main() {
    console.log("=".repeat(60));
    console.log("🚀 DEPLOYMENT DE LICITACIÓN PÚBLICA - BLOCKCHAIN PERÚ");
    console.log("=".repeat(60));

    // Obtener información de la red
    const network = await ethers.provider.getNetwork();
    console.log(`\n📡 Red: ${network.name} (Chain ID: ${network.chainId})`);

    // Obtener cuenta deployer
    const [deployer] = await ethers.getSigners();
    console.log(`👤 Deployer: ${deployer.address}`);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);

    // Validar balance suficiente
    if (balance < ethers.parseEther("0.1")) {
        console.warn("⚠️  ADVERTENCIA: Balance bajo. Asegúrate de tener suficiente ETH para el deployment.");
    }

    console.log("\n" + "-".repeat(60));
    console.log("📦 Desplegando contrato LicitacionPublica...");
    console.log("-".repeat(60));

    // Configuración inicial
    const presupuestoInicial = ethers.parseEther("1000"); // 1000 ETH de presupuesto inicial
    console.log(`💵 Presupuesto inicial: ${ethers.formatEther(presupuestoInicial)} ETH`);

    // Desplegar contrato
    const LicitacionPublica = await ethers.getContractFactory("LicitacionPublica");
    const licitacion = await LicitacionPublica.deploy(presupuestoInicial);

    console.log("⏳ Esperando confirmación del deployment...");
    await licitacion.waitForDeployment();

    const contratoAddress = await licitacion.getAddress();

    console.log("\n" + "=".repeat(60));
    console.log("✅ DEPLOYMENT EXITOSO");
    console.log("=".repeat(60));
    console.log(`📍 Dirección del contrato: ${contratoAddress}`);
    console.log(`👑 Administrador: ${deployer.address}`);
    console.log(`💰 Presupuesto configurado: ${ethers.formatEther(presupuestoInicial)} ETH`);

    // Verificar deployment
    console.log("\n" + "-".repeat(60));
    console.log("🔍 Verificando deployment...");
    console.log("-".repeat(60));

    const admin = await licitacion.admin();
    const presupuesto = await licitacion.presupuesto();
    const contador = await licitacion.contadorLicitaciones();

    console.log(`✓ Admin verificado: ${admin}`);
    console.log(`✓ Presupuesto verificado: ${ethers.formatEther(presupuesto)} ETH`);
    console.log(`✓ Contador de licitaciones: ${contador}`);

    // Guardar información del deployment
    const deploymentInfo = {
        network: network.name,
        chainId: Number(network.chainId),
        contractAddress: contratoAddress,
        deployer: deployer.address,
        presupuestoInicial: ethers.formatEther(presupuestoInicial),
        timestamp: new Date().toISOString(),
        blockNumber: await ethers.provider.getBlockNumber()
    };

    console.log("\n" + "-".repeat(60));
    console.log("📄 Información del Deployment:");
    console.log("-".repeat(60));
    console.log(JSON.stringify(deploymentInfo, null, 2));

    // Instrucciones para verificación en Etherscan
    if (network.chainId === 11155111n || network.chainId === 1n) {
        console.log("\n" + "-".repeat(60));
        console.log("🔐 PARA VERIFICAR EN ETHERSCAN:");
        console.log("-".repeat(60));
        console.log("Ejecuta el siguiente comando:");
        console.log("");
        console.log(`npx hardhat verify --network ${network.name} ${contratoAddress} "${presupuestoInicial}"`);
        console.log("");
    }

    // Instrucciones de uso
    console.log("\n" + "=".repeat(60));
    console.log("📖 PRÓXIMOS PASOS:");
    console.log("=".repeat(60));
    console.log("1. Registrar proveedores con: registrarProveedor(address)");
    console.log("2. Crear licitaciones con: crearLicitacion(titulo, desc, presupuesto, dias)");
    console.log("3. Los proveedores pueden presentar propuestas");
    console.log("4. Adjudicar licitación al ganador");
    console.log("5. Gestionar hitos y liberar pagos");
    console.log("\n💡 Consejo: Guarda la dirección del contrato para interactuar con él.");
    console.log("=".repeat(60));

    // Ejemplo de interacción (solo en red local)
    if (network.chainId === 31337n) {
        console.log("\n" + "-".repeat(60));
        console.log("🧪 MODO DESARROLLO - Ejecutando configuración inicial...");
        console.log("-".repeat(60));

        // Fondear el contrato
        const tx = await deployer.sendTransaction({
            to: contratoAddress,
            value: ethers.parseEther("100")
        });
        await tx.wait();
        console.log("✓ Contrato fondeado con 100 ETH");

        const balanceContrato = await licitacion.obtenerBalance();
        console.log(`✓ Balance del contrato: ${ethers.formatEther(balanceContrato)} ETH`);
    }

    console.log("\n🎉 ¡Deployment completado con éxito!\n");

    return {
        contrato: licitacion,
        address: contratoAddress,
        deployer: deployer.address
    };
}

// Ejecutar script
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ ERROR EN EL DEPLOYMENT:");
        console.error("=".repeat(60));
        console.error(error);
        console.error("=".repeat(60));
        process.exit(1);
    });

module.exports = { main };
