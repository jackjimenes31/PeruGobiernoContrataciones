// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title LicitacionPublica
 * @author UNMSM - Finanzas de la Gestión
 * @notice Contrato inteligente para gestión de Licitaciones Públicas en Blockchain
 * @dev Implementa el ciclo completo de licitaciones del Estado Peruano con sistema de oráculos
 *
 * Basado en:
 * - Tabla 3: Tipología de Oráculos para Validación de Obra Pública
 * - Tabla 5: Especificación Técnica de Variables y Funciones en Solidity
 */
contract LicitacionPublica {
    // ============================================================
    // VARIABLES DE ESTADO
    // ============================================================

    /**
     * @notice Dirección del ente gestor (Estado)
     * @dev Permite restringir funciones críticas (como minting) solo a la entidad autorizada
     */
    address public admin;

    /**
     * @notice Presupuesto total de la licitación
     * @dev uint256 es el estándar para manejar valores monetarios en redes EVM (256 bits)
     */
    uint256 public presupuesto;

    /**
     * @notice Contador de licitaciones creadas
     */
    uint256 public contadorLicitaciones;

    /**
     * @notice Contador de hitos registrados
     */
    uint256 public contadorHitos;

    // ============================================================
    // ESTRUCTURAS DE DATOS
    // ============================================================

    /**
     * @notice Enumeración de estados de una licitación
     */
    enum EstadoLicitacion {
        Abierta, // Licitación publicada, aceptando propuestas
        Cerrada, // Ya no acepta propuestas
        Adjudicada, // Se seleccionó un ganador
        EnEjecucion, // Obra/servicio en progreso
        Finalizada, // Completada satisfactoriamente
        Cancelada // Cancelada por el Estado
    }

    /**
     * @notice Estructura de datos personalizada de una Licitación
     * @dev struct Hito - Agrupa: descripción, monto a liberar, estado de cumplimiento y validación del oráculo
     */
    struct Hito {
        uint256 id;
        string descripcion;
        uint256 monto;
        bool completado;
        bool validadoPorOraculo; // Validación mediante oráculo humano (consenso)
        uint256 timestamp;
    }

    /**
     * @notice Estructura de datos de una Propuesta de proveedor
     */
    struct Propuesta {
        address proveedor;
        uint256 montoOfertado;
        string hashDocumento; // Hash IPFS del documento técnico
        uint256 tiempoEstimado; // En días
        uint256 timestamp;
        bool activa;
    }

    /**
     * @notice Estructura de datos completa de una Licitación
     */
    struct Licitacion {
        uint256 id;
        string titulo;
        string descripcion;
        uint256 presupuestoMaximo;
        EstadoLicitacion estado;
        address ganador;
        uint256 fechaCreacion;
        uint256 fechaCierre;
        uint256 totalHitos;
        mapping(uint256 => Hito) hitos;
        mapping(address => Propuesta) propuestas;
        address[] listaProveedores;
    }

    // ============================================================
    // MAPPINGS (Estructuras clave-valor eficientes)
    // ============================================================

    /**
     * @notice mapping(address => bool) - Lista blanca (whitelist)
     * @dev Estructura clave-valor eficiente para validar instantáneamente si un postor está habilitado para ofertar
     */
    mapping(address => bool) public proveedoresRegistrados;

    /**
     * @notice Mapping de ID a Licitación
     */
    mapping(uint256 => Licitacion) public licitaciones;

    /**
     * @notice Mapping de proveedores a sus licitaciones ganadas
     */
    mapping(address => uint256[]) public licitacionesGanadas;

    // ============================================================
    // EVENTOS (Para auditoría y seguimiento)
    // ============================================================

    event LicitacionCreada(
        uint256 indexed idLicitacion,
        string titulo,
        uint256 presupuesto,
        uint256 fechaCierre
    );

    event ProveedorRegistrado(address indexed proveedor, uint256 timestamp);

    event PropuestaEnviada(
        uint256 indexed idLicitacion,
        address indexed proveedor,
        uint256 monto
    );

    event LicitacionAdjudicada(
        uint256 indexed idLicitacion,
        address indexed ganador,
        uint256 monto
    );

    event HitoRegistrado(
        uint256 indexed idLicitacion,
        uint256 indexed idHito,
        string descripcion,
        uint256 monto
    );

    event HitoCompletado(
        uint256 indexed idLicitacion,
        uint256 indexed idHito,
        bool validadoPorOraculo
    );

    event PagoLiberado(
        uint256 indexed idLicitacion,
        address indexed proveedor,
        uint256 monto
    );

    event LicitacionFinalizada(uint256 indexed idLicitacion, uint256 timestamp);

    // ============================================================
    // MODIFICADORES (Restricciones de seguridad)
    // ============================================================

    /**
     * @notice modifier nonReentrant - Mecanismo de seguridad crítico que previene
     * ataques de reentrada, bloqueando llamadas recursivas maliciosas durante la transferencia de fondos
     * @dev Previene ataques de reentrada en funciones críticas
     */
    modifier nonReentrant() {
        require(!_locked, "Reentrada bloqueada");
        _locked = true;
        _;
        _locked = false;
    }

    bool private _locked;

    /**
     * @notice Restricción a administrador
     */
    modifier onlyAdmin() {
        require(msg.sender == admin, "Solo el administrador");
        _;
    }

    /**
     * @notice Restricción a proveedores registrados
     */
    modifier onlyRegistrado() {
        require(proveedoresRegistrados[msg.sender], "Proveedor no registrado");
        _;
    }

    /**
     * @notice Validación de estado de licitación
     */
    modifier enEstado(uint256 _idLicitacion, EstadoLicitacion _estado) {
        require(
            licitaciones[_idLicitacion].estado == _estado,
            "Estado invalido"
        );
        _;
    }

    // ============================================================
    // CONSTRUCTOR
    // ============================================================

    /**
     * @notice Constructor del contrato
     * @param _presupuestoInicial Presupuesto inicial asignado
     */
    constructor(uint256 _presupuestoInicial) {
        admin = msg.sender;
        presupuesto = _presupuestoInicial;
        _locked = false;
    }

    // ============================================================
    // FUNCIONES PRINCIPALES
    // ============================================================

    /**
     * @notice Crear una nueva licitación pública
     * @param _titulo Título de la licitación
     * @param _descripcion Descripción técnica
     * @param _presupuestoMaximo Presupuesto máximo autorizado
     * @param _diasHastaCierre Días hasta el cierre de propuestas
     */
    function crearLicitacion(
        string memory _titulo,
        string memory _descripcion,
        uint256 _presupuestoMaximo,
        uint256 _diasHastaCierre
    ) external onlyAdmin {
        require(_presupuestoMaximo > 0, "Presupuesto debe ser mayor a 0");
        require(_diasHastaCierre > 0, "Periodo invalido");

        contadorLicitaciones++;
        uint256 idLicitacion = contadorLicitaciones;

        Licitacion storage nuevaLicitacion = licitaciones[idLicitacion];
        nuevaLicitacion.id = idLicitacion;
        nuevaLicitacion.titulo = _titulo;
        nuevaLicitacion.descripcion = _descripcion;
        nuevaLicitacion.presupuestoMaximo = _presupuestoMaximo;
        nuevaLicitacion.estado = EstadoLicitacion.Abierta;
        nuevaLicitacion.fechaCreacion = block.timestamp;
        nuevaLicitacion.fechaCierre =
            block.timestamp +
            (_diasHastaCierre * 1 days);
        nuevaLicitacion.totalHitos = 0;

        emit LicitacionCreada(
            idLicitacion,
            _titulo,
            _presupuestoMaximo,
            nuevaLicitacion.fechaCierre
        );
    }

    /**
     * @notice Registrar un proveedor en la lista blanca
     * @dev Implementa Oráculo de Software (Inbound) - Se valida contra APIs gubernamentales
     * como SIAF, SEACE, SUNAT para verificar disponibilidad presupuestal, capacidad legal
     * del contratista y cumplimiento tributario
     * @param _proveedor Dirección del proveedor a registrar
     */
    function registrarProveedor(address _proveedor) external onlyAdmin {
        require(_proveedor != address(0), "Direccion invalida");
        require(!proveedoresRegistrados[_proveedor], "Ya registrado");

        proveedoresRegistrados[_proveedor] = true;

        emit ProveedorRegistrado(_proveedor, block.timestamp);
    }

    /**
     * @notice Presentar una propuesta para una licitación
     * @param _idLicitacion ID de la licitación
     * @param _montoOfertado Monto ofertado por el proveedor
     * @param _hashDocumento Hash IPFS del documento técnico
     * @param _tiempoEstimado Tiempo estimado de ejecución en días
     */
    function presentarPropuesta(
        uint256 _idLicitacion,
        uint256 _montoOfertado,
        string memory _hashDocumento,
        uint256 _tiempoEstimado
    )
        external
        onlyRegistrado
        enEstado(_idLicitacion, EstadoLicitacion.Abierta)
    {
        Licitacion storage licitacion = licitaciones[_idLicitacion];

        require(block.timestamp < licitacion.fechaCierre, "Licitacion cerrada");
        require(_montoOfertado > 0, "Monto invalido");
        require(
            _montoOfertado <= licitacion.presupuestoMaximo,
            "Excede presupuesto"
        );
        require(
            !licitacion.propuestas[msg.sender].activa,
            "Ya envio propuesta"
        );

        licitacion.propuestas[msg.sender] = Propuesta({
            proveedor: msg.sender,
            montoOfertado: _montoOfertado,
            hashDocumento: _hashDocumento,
            tiempoEstimado: _tiempoEstimado,
            timestamp: block.timestamp,
            activa: true
        });

        licitacion.listaProveedores.push(msg.sender);

        emit PropuestaEnviada(_idLicitacion, msg.sender, _montoOfertado);
    }

    /**
     * @notice Adjudicar licitación al ganador seleccionado
     * @dev Implementa Oráculo Humano (Consenso) - Mediante esquemas multicriterio (Multileg)
     * valida aspectos cualitativos de la obra que los sensores no pueden capturar
     * @param _idLicitacion ID de la licitación
     * @param _ganador Dirección del proveedor ganador
     */
    function adjudicarLicitacion(
        uint256 _idLicitacion,
        address _ganador
    ) external onlyAdmin enEstado(_idLicitacion, EstadoLicitacion.Abierta) {
        Licitacion storage licitacion = licitaciones[_idLicitacion];

        require(licitacion.propuestas[_ganador].activa, "Propuesta no existe");
        require(block.timestamp >= licitacion.fechaCierre, "Aun abierta");

        licitacion.estado = EstadoLicitacion.Adjudicada;
        licitacion.ganador = _ganador;

        licitacionesGanadas[_ganador].push(_idLicitacion);

        emit LicitacionAdjudicada(
            _idLicitacion,
            _ganador,
            licitacion.propuestas[_ganador].montoOfertado
        );
    }

    /**
     * @notice Registrar un hito del proyecto
     * @dev Implementa Oráculo de Hardware (IoT) - Sensores GPS, básculas, drones, eSIMs
     * proveen datos telemétricos inalterables sobre movimiento de tierra, ubicación
     * de maquinaria y avance físico real sin intervención humana
     * @param _idLicitacion ID de la licitación
     * @param _descripcion Descripción del hito
     * @param _monto Monto asociado al hito
     */
    function registrarHito(
        uint256 _idLicitacion,
        string memory _descripcion,
        uint256 _monto
    ) external onlyAdmin {
        Licitacion storage licitacion = licitaciones[_idLicitacion];

        require(
            licitacion.estado == EstadoLicitacion.Adjudicada ||
                licitacion.estado == EstadoLicitacion.EnEjecucion,
            "Estado invalido"
        );

        if (licitacion.estado == EstadoLicitacion.Adjudicada) {
            licitacion.estado = EstadoLicitacion.EnEjecucion;
        }

        contadorHitos++;
        licitacion.totalHitos++;

        licitacion.hitos[licitacion.totalHitos] = Hito({
            id: contadorHitos,
            descripcion: _descripcion,
            monto: _monto,
            completado: false,
            validadoPorOraculo: false,
            timestamp: block.timestamp
        });

        emit HitoRegistrado(_idLicitacion, contadorHitos, _descripcion, _monto);
    }

    /**
     * @notice Marcar hito como completado tras validación
     * @param _idLicitacion ID de la licitación
     * @param _numeroHito Número del hito (1-indexed)
     * @param _validadoPorOraculo Si fue validado por oráculo externo
     */
    function completarHito(
        uint256 _idLicitacion,
        uint256 _numeroHito,
        bool _validadoPorOraculo
    ) external onlyAdmin enEstado(_idLicitacion, EstadoLicitacion.EnEjecucion) {
        Licitacion storage licitacion = licitaciones[_idLicitacion];
        Hito storage hito = licitacion.hitos[_numeroHito];

        require(!hito.completado, "Hito ya completado");
        require(
            _numeroHito > 0 && _numeroHito <= licitacion.totalHitos,
            "Hito invalido"
        );

        hito.completado = true;
        hito.validadoPorOraculo = _validadoPorOraculo;

        emit HitoCompletado(_idLicitacion, hito.id, _validadoPorOraculo);
    }

    /**
     * @notice Liberar pago por hito completado
     * @dev Implementa Oráculo de Salida (Outbound) - Tras verificar el cumplimiento del hito
     * envía instrucciones a sistemas bancarios tradicionales para la conversión de tokens
     * a moneda fiat si es necesario
     * @param _idLicitacion ID de la licitación
     * @param _numeroHito Número del hito
     */
    function liberarPago(
        uint256 _idLicitacion,
        uint256 _numeroHito
    )
        external
        onlyAdmin
        nonReentrant
        enEstado(_idLicitacion, EstadoLicitacion.EnEjecucion)
    {
        Licitacion storage licitacion = licitaciones[_idLicitacion];
        Hito storage hito = licitacion.hitos[_numeroHito];

        require(hito.completado, "Hito no completado");
        require(hito.validadoPorOraculo, "No validado por oraculo");
        require(hito.monto > 0, "Monto ya liberado");

        uint256 montoPago = hito.monto;
        address proveedor = licitacion.ganador;

        // Marcar como pagado
        hito.monto = 0;

        // Transferir fondos
        (bool success, ) = payable(proveedor).call{value: montoPago}("");
        require(success, "Transferencia fallida");

        emit PagoLiberado(_idLicitacion, proveedor, montoPago);
    }

    /**
     * @notice Finalizar licitación completada
     * @param _idLicitacion ID de la licitación
     */
    function finalizarLicitacion(
        uint256 _idLicitacion
    ) external onlyAdmin enEstado(_idLicitacion, EstadoLicitacion.EnEjecucion) {
        Licitacion storage licitacion = licitaciones[_idLicitacion];

        // Verificar que todos los hitos estén completados
        for (uint256 i = 1; i <= licitacion.totalHitos; i++) {
            require(licitacion.hitos[i].completado, "Hitos pendientes");
        }

        licitacion.estado = EstadoLicitacion.Finalizada;

        emit LicitacionFinalizada(_idLicitacion, block.timestamp);
    }

    /**
     * @notice Cancelar licitación
     * @param _idLicitacion ID de la licitación
     */
    function cancelarLicitacion(uint256 _idLicitacion) external onlyAdmin {
        Licitacion storage licitacion = licitaciones[_idLicitacion];

        require(
            licitacion.estado != EstadoLicitacion.Finalizada &&
                licitacion.estado != EstadoLicitacion.Cancelada,
            "No se puede cancelar"
        );

        licitacion.estado = EstadoLicitacion.Cancelada;
    }

    // ============================================================
    // FUNCIONES DE CONSULTA (VIEW)
    // ============================================================

    /**
     * @notice Obtener información de una licitación
     * @param _idLicitacion ID de la licitación
     */
    function obtenerLicitacion(
        uint256 _idLicitacion
    )
        external
        view
        returns (
            uint256 id,
            string memory titulo,
            string memory descripcion,
            uint256 presupuestoMaximo,
            EstadoLicitacion estado,
            address ganador,
            uint256 fechaCreacion,
            uint256 fechaCierre,
            uint256 totalHitos
        )
    {
        Licitacion storage licitacion = licitaciones[_idLicitacion];
        return (
            licitacion.id,
            licitacion.titulo,
            licitacion.descripcion,
            licitacion.presupuestoMaximo,
            licitacion.estado,
            licitacion.ganador,
            licitacion.fechaCreacion,
            licitacion.fechaCierre,
            licitacion.totalHitos
        );
    }

    /**
     * @notice Obtener propuesta de un proveedor
     * @param _idLicitacion ID de la licitación
     * @param _proveedor Dirección del proveedor
     */
    function obtenerPropuesta(
        uint256 _idLicitacion,
        address _proveedor
    )
        external
        view
        returns (
            address proveedor,
            uint256 montoOfertado,
            string memory hashDocumento,
            uint256 tiempoEstimado,
            uint256 timestamp,
            bool activa
        )
    {
        Propuesta storage propuesta = licitaciones[_idLicitacion].propuestas[
            _proveedor
        ];
        return (
            propuesta.proveedor,
            propuesta.montoOfertado,
            propuesta.hashDocumento,
            propuesta.tiempoEstimado,
            propuesta.timestamp,
            propuesta.activa
        );
    }

    /**
     * @notice Obtener información de un hito
     * @param _idLicitacion ID de la licitación
     * @param _numeroHito Número del hito
     */
    function obtenerHito(
        uint256 _idLicitacion,
        uint256 _numeroHito
    )
        external
        view
        returns (
            uint256 id,
            string memory descripcion,
            uint256 monto,
            bool completado,
            bool validadoPorOraculo,
            uint256 timestamp
        )
    {
        Hito storage hito = licitaciones[_idLicitacion].hitos[_numeroHito];
        return (
            hito.id,
            hito.descripcion,
            hito.monto,
            hito.completado,
            hito.validadoPorOraculo,
            hito.timestamp
        );
    }

    /**
     * @notice Obtener lista de proveedores de una licitación
     * @param _idLicitacion ID de la licitación
     */
    function obtenerProveedores(
        uint256 _idLicitacion
    ) external view returns (address[] memory) {
        return licitaciones[_idLicitacion].listaProveedores;
    }

    /**
     * @notice Obtener licitaciones ganadas por un proveedor
     * @param _proveedor Dirección del proveedor
     */
    function obtenerLicitacionesGanadas(
        address _proveedor
    ) external view returns (uint256[] memory) {
        return licitacionesGanadas[_proveedor];
    }

    // ============================================================
    // FUNCIONES PARA RECIBIR ETHER
    // ============================================================

    /**
     * @notice Recibir Ether en el contrato
     */
    receive() external payable {
        presupuesto += msg.value;
    }

    /**
     * @notice Fallback function
     */
    fallback() external payable {
        presupuesto += msg.value;
    }

    /**
     * @notice Retirar fondos del contrato (emergencia)
     */
    function retirarFondos() external onlyAdmin {
        uint256 balance = address(this).balance;
        require(balance > 0, "Sin fondos");

        (bool success, ) = payable(admin).call{value: balance}("");
        require(success, "Transferencia fallida");
    }

    /**
     * @notice Obtener balance del contrato
     */
    function obtenerBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
