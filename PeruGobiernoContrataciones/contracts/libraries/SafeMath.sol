// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SafeMath
 * @notice Librería para operaciones matemáticas seguras
 * @dev NOTA: En Solidity 0.8+, las operaciones matemáticas tienen protección integrada contra overflow/underflow.
 * Esta librería se mantiene para compatibilidad y claridad en el código.
 * Para versiones anteriores a 0.8, esta librería es CRÍTICA para evitar vulnerabilidades.
 */
library SafeMath {
    /**
     * @notice Suma de dos números con protección contra overflow
     * @param a Primer sumando
     * @param b Segundo sumando
     * @return uint256 Resultado de a + b
     */
    function add(uint256 a, uint256 b) internal pure returns (uint256) {
        return a + b; // En 0.8+ revierte automáticamente si hay overflow
    }
    
    /**
     * @notice Resta de dos números con protección contra underflow
     * @param a Minuendo
     * @param b Sustraendo
     * @return uint256 Resultado de a - b
     */
    function sub(uint256 a, uint256 b) internal pure returns (uint256) {
        return a - b; // Revierte si b > a
    }
    
    /**
     * @notice Resta con mensaje de error personalizado
     * @param a Minuendo
     * @param b Sustraendo
     * @param errorMessage Mensaje de error
     * @return uint256 Resultado de a - b
     */
    function sub(uint256 a, uint256 b, string memory errorMessage) internal pure returns (uint256) {
        require(b <= a, errorMessage);
        return a - b;
    }
    
    /**
     * @notice Multiplicación de dos números
     * @param a Primer factor
     * @param b Segundo factor
     * @return uint256 Resultado de a * b
     */
    function mul(uint256 a, uint256 b) internal pure returns (uint256) {
        return a * b; // Revierte automáticamente en overflow
    }
    
    /**
     * @notice División de dos números
     * @param a Dividendo
     * @param b Divisor
     * @return uint256 Resultado de a / b (división entera)
     */
    function div(uint256 a, uint256 b) internal pure returns (uint256) {
        return a / b; // Revierte automáticamente si b == 0
    }
    
    /**
     * @notice División con mensaje de error personalizado
     * @param a Dividendo
     * @param b Divisor
     * @param errorMessage Mensaje de error
     * @return uint256 Resultado de a / b
     */
    function div(uint256 a, uint256 b, string memory errorMessage) internal pure returns (uint256) {
        require(b > 0, errorMessage);
        return a / b;
    }
    
    /**
     * @notice Módulo de dos números
     * @param a Dividendo
     * @param b Divisor
     * @return uint256 Resto de a / b
     */
    function mod(uint256 a, uint256 b) internal pure returns (uint256) {
        return a % b; // Revierte si b == 0
    }
    
    /**
     * @notice Módulo con mensaje de error personalizado
     * @param a Dividendo
     * @param b Divisor
     * @param errorMessage Mensaje de error
     * @return uint256 Resto de a / b
     */
    function mod(uint256 a, uint256 b, string memory errorMessage) internal pure returns (uint256) {
        require(b > 0, errorMessage);
        return a % b;
    }
}
