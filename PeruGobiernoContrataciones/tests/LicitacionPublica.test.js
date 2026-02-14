const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

/**
 * Tests completos para el contrato LicitacionPublica
 * 
 * Cobertura:
 * - Creación de licitaciones
 * - Registro de proveedores
 * - Presentación de propuestas
 * - Adjudicación
 * - Gestión de hitos
 * - Sistema de pagos
 * - Control de acceso
 * - Validación de oráculos
 */
describe("LicitacionPublica - Tests Completos", function () {

    // ============================================================
    // FIXTURE: Configuración inicial para cada test
    // ============================================================

    async function deployLicitacionFixture() {
        // Obtener cuentas de prueba
        const [admin, proveedor1, proveedor2, proveedor3] = await ethers.getSigners();

        // Desplegar contrato
        const presupuestoInicial = ethers.parseEther("100"); // 100 ETH
        const LicitacionPublica = await ethers.getContractFactory("LicitacionPublica");
        const contrato = await LicitacionPublica.deploy(presupuestoInicial);

        return { contrato, admin, proveedor1, proveedor2, proveedor3, presupuestoInicial };
    }

    // ============================================================
    // TESTS DE DESPLIEGUE
    // ============================================================

    describe("Despliegue del Contrato", function () {
        it("Debe establecer correctamente el administrador", async function () {
            const { contrato, admin } = await loadFixture(deployLicitacionFixture);
            expect(await contrato.admin()).to.equal(admin.address);
        });

        it("Debe establecer el presupuesto inicial", async function () {
            const { contrato, presupuestoInicial } = await loadFixture(deployLicitacionFixture);
            expect(await contrato.presupuesto()).to.equal(presupuestoInicial);
        });

        it("Debe inicializar contadores en 0", async function () {
            const { contrato } = await loadFixture(deployLicitacionFixture);
            expect(await contrato.contadorLicitaciones()).to.equal(0);
            expect(await contrato.contadorHitos()).to.equal(0);
        });
    });

    // ============================================================
    // TESTS DE REGISTRO DE PROVEEDORES
    // ============================================================

    describe("Registro de Proveedores (Oráculo de Software - Inbound)", function () {
        it("El admin debe poder registrar proveedores", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // No validar el timestamp exacto ya que puede variar por timing
            await expect(contrato.registrarProveedor(proveedor1.address))
                .to.emit(contrato, "ProveedorRegistrado")
                .withArgs(proveedor1.address, await time.latest() + 1);

            expect(await contrato.proveedoresRegistrados(proveedor1.address)).to.be.true;
        });

        it("No debe permitir registro de dirección cero", async function () {
            const { contrato } = await loadFixture(deployLicitacionFixture);

            await expect(
                contrato.registrarProveedor(ethers.ZeroAddress)
            ).to.be.revertedWith("Direccion invalida");
        });

        it("No debe permitir registro duplicado", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.registrarProveedor(proveedor1.address);

            await expect(
                contrato.registrarProveedor(proveedor1.address)
            ).to.be.revertedWith("Ya registrado");
        });

        it("Solo el admin puede registrar proveedores", async function () {
            const { contrato, proveedor1, proveedor2 } = await loadFixture(deployLicitacionFixture);

            await expect(
                contrato.connect(proveedor1).registrarProveedor(proveedor2.address)
            ).to.be.revertedWith("Solo el administrador");
        });
    });

    // ============================================================
    // TESTS DE CREACIÓN DE LICITACIONES
    // ============================================================

    describe("Creación de Licitaciones", function () {
        it("El admin debe poder crear una licitación", async function () {
            const { contrato } = await loadFixture(deployLicitacionFixture);

            const titulo = "Construcción de Puente en Lima";
            const descripcion = "Puente vehicular de 500m en Av. Principal";
            const presupuesto = ethers.parseEther("50");
            const dias = 30;

            await expect(contrato.crearLicitacion(titulo, descripcion, presupuesto, dias))
                .to.emit(contrato, "LicitacionCreada");

            const licitacion = await contrato.obtenerLicitacion(1);
            expect(licitacion.titulo).to.equal(titulo);
            expect(licitacion.presupuestoMaximo).to.equal(presupuesto);
            expect(licitacion.estado).to.equal(0); // EstadoLicitacion.Abierta
        });

        it("No debe permitir presupuesto cero", async function () {
            const { contrato } = await loadFixture(deployLicitacionFixture);

            await expect(
                contrato.crearLicitacion("Test", "Test", 0, 30)
            ).to.be.revertedWith("Presupuesto debe ser mayor a 0");
        });

        it("No debe permitir periodo cero", async function () {
            const { contrato } = await loadFixture(deployLicitacionFixture);

            await expect(
                contrato.crearLicitacion("Test", "Test", ethers.parseEther("10"), 0)
            ).to.be.revertedWith("Periodo invalido");
        });

        it("Debe incrementar el contador de licitaciones", async function () {
            const { contrato } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test 1", "Desc", ethers.parseEther("10"), 30);
            expect(await contrato.contadorLicitaciones()).to.equal(1);

            await contrato.crearLicitacion("Test 2", "Desc", ethers.parseEther("20"), 30);
            expect(await contrato.contadorLicitaciones()).to.equal(2);
        });
    });

    // ============================================================
    // TESTS DE PRESENTACIÓN DE PROPUESTAS
    // ============================================================

    describe("Presentación de Propuestas", function () {
        it("Proveedor registrado debe poder presentar propuesta", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // Crear licitación
            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 30);

            // Registrar proveedor
            await contrato.registrarProveedor(proveedor1.address);

            // Presentar propuesta
            const monto = ethers.parseEther("45");
            const hashDoc = "QmXYZ123ABC..."; // Hash IPFS simulado
            const tiempo = 120; // días

            await expect(
                contrato.connect(proveedor1).presentarPropuesta(1, monto, hashDoc, tiempo)
            ).to.emit(contrato, "PropuestaEnviada")
                .withArgs(1, proveedor1.address, monto);

            const propuesta = await contrato.obtenerPropuesta(1, proveedor1.address);
            expect(propuesta.montoOfertado).to.equal(monto);
            expect(propuesta.activa).to.be.true;
        });

        it("No debe permitir propuestas de proveedores no registrados", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 30);

            await expect(
                contrato.connect(proveedor1).presentarPropuesta(
                    1,
                    ethers.parseEther("45"),
                    "hash",
                    120
                )
            ).to.be.revertedWith("Proveedor no registrado");
        });

        it("No debe permitir montos que excedan el presupuesto", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 30);
            await contrato.registrarProveedor(proveedor1.address);

            await expect(
                contrato.connect(proveedor1).presentarPropuesta(
                    1,
                    ethers.parseEther("60"), // Excede presupuesto
                    "hash",
                    120
                )
            ).to.be.revertedWith("Excede presupuesto");
        });

        it("No debe permitir propuestas duplicadas del mismo proveedor", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 30);
            await contrato.registrarProveedor(proveedor1.address);

            await contrato.connect(proveedor1).presentarPropuesta(
                1,
                ethers.parseEther("45"),
                "hash",
                120
            );

            await expect(
                contrato.connect(proveedor1).presentarPropuesta(
                    1,
                    ethers.parseEther("40"),
                    "hash2",
                    120
                )
            ).to.be.revertedWith("Ya envio propuesta");
        });
    });

    // ============================================================
    // TESTS DE ADJUDICACIÓN (Oráculo Humano - Consenso)
    // ============================================================

    describe("Adjudicación de Licitación (Oráculo Humano)", function () {
        it("El admin debe poder adjudicar después del cierre", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // Crear licitación con 1 día
            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);

            // Presentar propuesta
            const monto = ethers.parseEther("45");
            await contrato.connect(proveedor1).presentarPropuesta(1, monto, "hash", 120);

            // Avanzar tiempo 2 días
            await time.increase(2 * 24 * 60 * 60);

            // Adjudicar
            await expect(contrato.adjudicarLicitacion(1, proveedor1.address))
                .to.emit(contrato, "LicitacionAdjudicada")
                .withArgs(1, proveedor1.address, monto);

            const licitacion = await contrato.obtenerLicitacion(1);
            expect(licitacion.ganador).to.equal(proveedor1.address);
            expect(licitacion.estado).to.equal(2); // EstadoLicitacion.Adjudicada
        });

        it("No debe permitir adjudicación antes del cierre", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 30);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(
                1,
                ethers.parseEther("45"),
                "hash",
                120
            );

            await expect(
                contrato.adjudicarLicitacion(1, proveedor1.address)
            ).to.be.revertedWith("Aun abierta");
        });
    });

    // ============================================================
    // TESTS DE HITOS (Oráculo de Hardware - IoT)
    // ============================================================

    describe("Gestión de Hitos (Oráculo de Hardware/IoT)", function () {
        it("El admin debe poder registrar hitos", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // Setup: crear y adjudicar licitación
            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(
                1,
                ethers.parseEther("45"),
                "hash",
                120
            );
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);

            // Registrar hito
            const descripcion = "Fase 1: Excavación completada";
            const monto = ethers.parseEther("10");

            await expect(contrato.registrarHito(1, descripcion, monto))
                .to.emit(contrato, "HitoRegistrado");

            const hito = await contrato.obtenerHito(1, 1);
            expect(hito.descripcion).to.equal(descripcion);
            expect(hito.monto).to.equal(monto);
            expect(hito.completado).to.be.false;
        });

        it("Debe cambiar estado a EnEjecucion al primer hito", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash", 120);
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);

            await contrato.registrarHito(1, "Hito 1", ethers.parseEther("10"));

            const licitacion = await contrato.obtenerLicitacion(1);
            expect(licitacion.estado).to.equal(3); // EstadoLicitacion.EnEjecucion
        });

        it("El admin debe poder completar hitos con validación de oráculo", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // Setup completo
            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash", 120);
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);
            await contrato.registrarHito(1, "Hito 1", ethers.parseEther("10"));

            // Completar hito con validación de oráculo
            await expect(contrato.completarHito(1, 1, true))
                .to.emit(contrato, "HitoCompletado")
                .withArgs(1, 1, true);

            const hito = await contrato.obtenerHito(1, 1);
            expect(hito.completado).to.be.true;
            expect(hito.validadoPorOraculo).to.be.true;
        });
    });

    // ============================================================
    // TESTS DE PAGOS (Oráculo de Salida - Outbound)
    // ============================================================

    describe("Liberación de Pagos (Oráculo de Salida)", function () {
        it("Debe liberar pagos solo para hitos completados y validados", async function () {
            const { contrato, admin, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // Setup completo
            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash", 120);
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);

            const montoPago = ethers.parseEther("10");
            await contrato.registrarHito(1, "Hito 1", montoPago);
            await contrato.completarHito(1, 1, true);

            // Fondear el contrato (usar el signer admin, no contrato.admin que es una dirección)
            await admin.sendTransaction({
                to: await contrato.getAddress(),
                value: ethers.parseEther("50")
            });

            // Obtener balance inicial del proveedor
            const balanceInicial = await ethers.provider.getBalance(proveedor1.address);

            // Liberar pago
            await expect(contrato.liberarPago(1, 1))
                .to.emit(contrato, "PagoLiberado")
                .withArgs(1, proveedor1.address, montoPago);

            // Verificar transferencia
            const balanceFinal = await ethers.provider.getBalance(proveedor1.address);
            expect(balanceFinal - balanceInicial).to.equal(montoPago);
        });

        it("No debe liberar pago si el hito no está validado por oráculo", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash", 120);
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);
            await contrato.registrarHito(1, "Hito 1", ethers.parseEther("10"));

            // Completar sin validación de oráculo
            await contrato.completarHito(1, 1, false);

            await expect(
                contrato.liberarPago(1, 1)
            ).to.be.revertedWith("No validado por oraculo");
        });
    });

    // ============================================================
    // TESTS DE FINALIZACIÓN
    // ============================================================

    describe("Finalización de Licitación", function () {
        it("Debe permitir finalizar cuando todos los hitos estén completados", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            // Setup
            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash", 120);
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);

            // Crear y completar hitos
            await contrato.registrarHito(1, "Hito 1", ethers.parseEther("10"));
            await contrato.completarHito(1, 1, true);

            await contrato.registrarHito(1, "Hito 2", ethers.parseEther("10"));
            await contrato.completarHito(1, 2, true);

            // Finalizar
            await expect(contrato.finalizarLicitacion(1))
                .to.emit(contrato, "LicitacionFinalizada")
                .withArgs(1, await time.latest() + 1);

            const licitacion = await contrato.obtenerLicitacion(1);
            expect(licitacion.estado).to.equal(4); // EstadoLicitacion.Finalizada
        });

        it("No debe permitir finalizar con hitos pendientes", async function () {
            const { contrato, proveedor1 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 1);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash", 120);
            await time.increase(2 * 24 * 60 * 60);
            await contrato.adjudicarLicitacion(1, proveedor1.address);
            await contrato.registrarHito(1, "Hito 1", ethers.parseEther("10"));
            // No completar el hito

            await expect(
                contrato.finalizarLicitacion(1)
            ).to.be.revertedWith("Hitos pendientes");
        });
    });

    // ============================================================
    // TESTS DE CONSULTAS
    // ============================================================

    describe("Funciones de Consulta", function () {
        it("Debe obtener lista de proveedores de una licitación", async function () {
            const { contrato, proveedor1, proveedor2 } = await loadFixture(deployLicitacionFixture);

            await contrato.crearLicitacion("Test", "Desc", ethers.parseEther("50"), 30);
            await contrato.registrarProveedor(proveedor1.address);
            await contrato.registrarProveedor(proveedor2.address);

            await contrato.connect(proveedor1).presentarPropuesta(1, ethers.parseEther("45"), "hash1", 120);
            await contrato.connect(proveedor2).presentarPropuesta(1, ethers.parseEther("40"), "hash2", 100);

            const proveedores = await contrato.obtenerProveedores(1);
            expect(proveedores.length).to.equal(2);
            expect(proveedores[0]).to.equal(proveedor1.address);
            expect(proveedores[1]).to.equal(proveedor2.address);
        });

        it("Debe obtener balance del contrato", async function () {
            const { contrato, admin } = await loadFixture(deployLicitacionFixture);

            const monto = ethers.parseEther("25");
            await admin.sendTransaction({
                to: await contrato.getAddress(),
                value: monto
            });

            expect(await contrato.obtenerBalance()).to.equal(monto);
        });
    });
});
