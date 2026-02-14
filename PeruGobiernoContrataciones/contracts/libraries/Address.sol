// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Address
 * @notice Librería de utilidades para manejar direcciones Ethereum de forma segura
 * @dev Proporciona funciones para validar y operar con direcciones
 */
library Address {
    /**
     * @notice Verifica si una dirección es un contrato
     * @param account Dirección a verificar
     * @return true si es un contrato, false si es una EOA (Externally Owned Account)
     */
    function isContract(address account) internal view returns (bool) {
        // Esta función devuelve false para:
        // - Cuentas externas (EOAs)
        // - Contratos en construcción
        // - Direcciones donde se creará un contrato
        // - Direcciones donde existió un contrato pero fue destruido
        
        uint256 size;
        assembly {
            size := extcodesize(account)
        }
        return size > 0;
    }
    
    /**
     * @notice Envía valor (Ether) a una dirección de forma segura
     * @param recipient Dirección del destinatario
     * @param amount Cantidad de Wei a enviar
     * @dev Revierte la transacción si falla el envío
     */
    function sendValue(address payable recipient, uint256 amount) internal {
        require(address(this).balance >= amount, "Address: saldo insuficiente");
        
        (bool success, ) = recipient.call{value: amount}("");
        require(success, "Address: envio fallido");
    }
    
    /**
     * @notice Llama a una función de un contrato de forma segura
     * @param target Dirección del contrato objetivo
     * @param data Datos de la función a llamar (encoded)
     * @return bytes Datos de retorno de la llamada
     */
    function functionCall(address target, bytes memory data) internal returns (bytes memory) {
        return functionCall(target, data, "Address: llamada fallida");
    }
    
    /**
     * @notice Llama a una función de un contrato con mensaje de error personalizado
     * @param target Dirección del contrato objetivo
     * @param data Datos de la función a llamar
     * @param errorMessage Mensaje de error si falla
     * @return bytes Datos de retorno
     */
    function functionCall(
        address target,
        bytes memory data,
        string memory errorMessage
    ) internal returns (bytes memory) {
        require(isContract(target), "Address: llamada a no-contrato");
        
        (bool success, bytes memory returndata) = target.call(data);
        return verifyCallResult(success, returndata, errorMessage);
    }
    
    /**
     * @notice Verifica el resultado de una llamada
     * @param success Si la llamada fue exitosa
     * @param returndata Datos de retorno
     * @param errorMessage Mensaje de error
     * @return bytes Datos de retorno procesados
     */
    function verifyCallResult(
        bool success,
        bytes memory returndata,
        string memory errorMessage
    ) internal pure returns (bytes memory) {
        if (success) {
            return returndata;
        } else {
            // Si hay datos de retorno, es un revert con razón
            if (returndata.length > 0) {
                // El retorno es un Error(string)
                assembly {
                    let returndata_size := mload(returndata)
                    revert(add(32, returndata), returndata_size)
                }
            } else {
                revert(errorMessage);
            }
        }
    }
}
