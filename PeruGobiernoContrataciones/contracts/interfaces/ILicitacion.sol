// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ILicitacion
 * @notice Interface estándar para contratos de licitaciones públicas
 * @dev Define las funciones principales que debe implementar cualquier contrato de licitación
 */
interface ILicitacion {
    
    /// @notice Estados posibles de una licitación
    enum EstadoLicitacion {
        Abierta,
        Cerrada,
        Adjudicada,
        EnEjecucion,
        Finalizada,
        Cancelada
    }
    
    /// @notice Eventos principales
    event LicitacionCreada(uint256 indexed idLicitacion, string titulo, uint256 presupuesto, uint256 fechaCierre);
    event ProveedorRegistrado(address indexed proveedor, uint256 timestamp);
    event PropuestaEnviada(uint256 indexed idLicitacion, address indexed proveedor, uint256 monto);
    event LicitacionAdjudicada(uint256 indexed idLicitacion, address indexed ganador, uint256 monto);
    event HitoCompletado(uint256 indexed idLicitacion, uint256 indexed idHito, bool validadoPorOraculo);
    event PagoLiberado(uint256 indexed idLicitacion, address indexed proveedor, uint256 monto);
    
    /// @notice Funciones principales
    function crearLicitacion(
        string memory _titulo,
        string memory _descripcion,
        uint256 _presupuestoMaximo,
        uint256 _diasHastaCierre
    ) external;
    
    function registrarProveedor(address _proveedor) external;
    
    function presentarPropuesta(
        uint256 _idLicitacion,
        uint256 _montoOfertado,
        string memory _hashDocumento,
        uint256 _tiempoEstimado
    ) external;
    
    function adjudicarLicitacion(uint256 _idLicitacion, address _ganador) external;
    
    function registrarHito(
        uint256 _idLicitacion,
        string memory _descripcion,
        uint256 _monto
    ) external;
    
    function completarHito(
        uint256 _idLicitacion,
        uint256 _numeroHito,
        bool _validadoPorOraculo
    ) external;
    
    function liberarPago(uint256 _idLicitacion, uint256 _numeroHito) external;
    
    function finalizarLicitacion(uint256 _idLicitacion) external;
    
    /// @notice Funciones de consulta
    function obtenerLicitacion(uint256 _idLicitacion)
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
        );
    
    function obtenerBalance() external view returns (uint256);
}
