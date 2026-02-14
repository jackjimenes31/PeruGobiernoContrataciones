# 🏛️ Sistema Blockchain para Contrataciones del Estado Peruano

![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)
![Hardhat](https://img.shields.io/badge/Hardhat-2.19-yellow)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Vite](https://img.shields.io/badge/Vite-6-646CFF)
![License](https://img.shields.io/badge/License-MIT-green)

**Implementación de tecnología Blockchain en las Contrataciones del Estado para mejorar la Eficiencia Institucional y reducir el Riesgo País en el Perú.**

Proyecto desarrollado para **UNMSM — Finanzas de la Gestión — Ciclo Verano 2026-0** como parte del estudio sobre modernización de procesos de contratación pública mediante tecnología blockchain.

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características Principales](#-características-principales)
- [Arquitectura del Sistema](#️-arquitectura-del-sistema)
- [Sistema de Oráculos](#-sistema-de-oráculos)
- [Instalación y Ejecución](#-instalación-y-ejecución)
- [Frontend (dApp)](#-frontend-dapp)
- [Smart Contract — Uso](#-smart-contract--uso)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías Utilizadas](#️-tecnologías-utilizadas)

---

## 🎯 Descripción

Este proyecto implementa un **sistema de licitaciones públicas descentralizado** usando smart contracts en la blockchain de Ethereum. Permite gestionar todo el ciclo de vida de una licitación pública de manera transparente, inmutable y auditable.

### Problema que Resuelve

Las contrataciones públicas tradicionales enfrentan:
- ❌ Falta de transparencia en los procesos
- ❌ Riesgo de corrupción y manipulación
- ❌ Burocracia excesiva y procesos lentos
- ❌ Dificultad en la auditoría de fondos

### Solución Blockchain

- ✅ **Transparencia total** — Toda la información en blockchain pública
- ✅ **Inmutabilidad** — Los registros no pueden ser alterados
- ✅ **Trazabilidad completa** — Auditoría en tiempo real de cada sol invertido
- ✅ **Automatización** — Smart contracts ejecutan reglas automáticamente
- ✅ **Reducción de costos** — Menos intermediarios y procesos manuales
- ✅ **Confianza** — Validación mediante 4 tipos de oráculos

---

## ⭐ Características Principales

### 🔐 Gestión de Acceso
- Rol de **administrador** (Estado) con control granular
- **Lista blanca (whitelist)** de proveedores verificados
- Validación automática vía oráculos gubernamentales

### 📝 Ciclo de Licitación Completo

| Fase | Descripción | Oráculo |
|------|-------------|---------|
| 1. Creación | Título, descripción, presupuesto, fechas | — |
| 2. Registro de Proveedores | Validación SIAF, SEACE, SUNAT | Software |
| 3. Presentación de Propuestas | Ofertas con hash IPFS | — |
| 4. Adjudicación | Selección transparente del ganador | Humano |
| 5. Gestión de Hitos | Progreso por fases + sensores IoT | Hardware |
| 6. Liberación de Pagos | Pagos condicionales (ETH → PEN) | Salida |

### 🖥️ Frontend Interactivo (dApp)
- Interfaz React moderna con diseño dark/futurista
- 8 módulos interactivos: Dashboard, Licitaciones, Proveedores, Propuestas, Hitos, Pagos, Eventos, Oráculos
- Simulación de transacciones blockchain con notificaciones
- Conexión a MetaMask
- Landing page con cubo 3D animado

---

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (dApp)                           │
│            React + Vite + Ethers.js                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │Dashboard │ │Licitación│ │Propuestas│ │  Pagos   │  ...  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
└────────────────────┬────────────────────────────────────────┘
                     │ MetaMask / Web3
                     ▼
┌─────────────────────────────────────────────────────────────┐
│               BLOCKCHAIN ETHEREUM                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          LicitacionPublica.sol (Solidity 0.8.20)     │   │
│  │  Licitaciones · Propuestas · Hitos · Pagos · Eventos │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              SISTEMA DE 4 ORÁCULOS                           │
│  💻 Software     📡 Hardware/IoT   👥 Humano    🏦 Salida   │
│  (SIAF/SEACE/    (GPS/Básculas/    (Consenso    (Token →    │
│   SUNAT)          Drones/eSIMs)     Multileg)    Fiat/PEN)  │
└─────────────────────────────────────────────────────────────┘
```

### Flujo de Trabajo

```mermaid
graph LR
    A[Estado crea Licitación] --> B[Proveedores presentan Propuestas]
    B --> C[Estado adjudica al Ganador]
    C --> D[Ejecución del Proyecto]
    D --> E[Registro de Hitos]
    E --> F{Hito Validado?}
    F -->|Sí| G[Liberación de Pago]
    F -->|No| E
    G --> H{Más Hitos?}
    H -->|Sí| E
    H -->|No| I[Finalización]
```

---

## 🔮 Sistema de Oráculos

El sistema implementa **4 tipos de oráculos** basados en investigación académica:

### 1️⃣ Oráculo de Software (Inbound)

Valida requisitos previos de proveedores consultando APIs gubernamentales:
- **SIAF** — Disponibilidad presupuestal
- **SEACE** — Capacidad legal del contratista
- **SUNAT** — Cumplimiento tributario (sin deudas)

**Implementación**: `registrarProveedor()`

### 2️⃣ Oráculo de Hardware (IoT)

Provee datos telemétricos inalterables del avance físico de obras:
- **Sensores GPS** — Ubicación de maquinaria
- **Básculas** — Medición de movimiento de tierra (m³)
- **Drones** — Fotografía aérea y avance visual
- **eSIMs** — Conectividad continua de dispositivos

**Implementación**: `registrarHito()` con datos de sensores

### 3️⃣ Oráculo Humano (Consenso)

Valida aspectos cualitativos (calidad, especificaciones, acabados) con esquema multicriterio:
- 👷 Supervisor de obra
- 🔍 Auditor interno
- 🏛️ Representante del Estado

**Implementación**: `adjudicarLicitacion()` y `completarHito()`

### 4️⃣ Oráculo de Salida (Outbound)

Convierte tokens a moneda fiat y ejecuta pagos bancarios:
1. Verificación de hito cumplido en blockchain
2. Conversión ETH/tokens → PEN (soles peruanos)
3. Transferencia bancaria al proveedor

**Implementación**: `liberarPago()`

---

## 🚀 Instalación y Ejecución

### Prerrequisitos

- **Node.js** v18+ y **npm**
- **MetaMask** (extensión del navegador, para interacción blockchain)
- **Git**

### 1. Clonar e Instalar

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/PeruGobiernoContrataciones.git
cd PeruGobiernoContrataciones

# Instalar dependencias del backend (Smart Contracts)
npm install

# Instalar dependencias del frontend
cd frontend
npm install
cd ..
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

Contenido del `.env`:

```env
PRIVATE_KEY=tu_clave_privada_aqui
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/TU_API_KEY
MAINNET_RPC_URL=https://mainnet.infura.io/v3/TU_API_KEY
ETHERSCAN_API_KEY=tu_etherscan_api_key
```

### 3. Compilar Smart Contracts

```bash
npm run compile
```

### 4. Ejecutar el Frontend (dApp)

```bash
# Opción A: Desde la raíz del proyecto
npm run frontend:dev

# Opción B: Directamente en frontend/
cd frontend
npm run dev
```

El frontend se abrirá en **http://localhost:5173**.

### 5. Ejecutar Tests

```bash
npm test
```

### Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run compile` | Compila los smart contracts con Hardhat |
| `npm test` | Ejecuta la suite de tests |
| `npm run test:coverage` | Tests con reporte de cobertura |
| `npm run node` | Inicia un nodo local de Hardhat |
| `npm run deploy:local` | Despliega contratos en red local |
| `npm run deploy:sepolia` | Despliega contratos en Sepolia testnet |
| `npm run frontend:dev` | Inicia el servidor de desarrollo del frontend |
| `npm run frontend:build` | Genera el build de producción del frontend |
| `npm run clean` | Limpia artefactos compilados |

---

## 🖥️ Frontend (dApp)

El frontend es una aplicación **React + Vite** con diseño dark/futurista que simula interacciones blockchain.

### Módulos

| Módulo | Descripción |
|--------|------------|
| **Dashboard** | Estadísticas generales, arquitectura y actividad reciente |
| **Licitaciones** | Crear y ver licitaciones con presupuesto y estado |
| **Proveedores** | Registrar proveedores con validación oracle (SIAF/SEACE/SUNAT) |
| **Propuestas** | Presentar propuestas con hash IPFS y montos |
| **Hitos** | Registrar y completar hitos con IoT, GPS y progreso |
| **Pagos** | Liberar pagos con conversión ETH → PEN vía oracle de salida |
| **Auditoría** | Log inmutable de todos los eventos blockchain |
| **Oráculos** | Panel informativo de los 4 tipos de oráculos |

### Características del Frontend

- **Simulación blockchain**: Cada acción simula una transacción (con delay, toast de confirmación y hash)
- **Conexión MetaMask**: Botón para conectar wallet real
- **Diseño responsivo**: Adaptable a distintos tamaños de pantalla
- **Animaciones**: Cubo 3D, partículas, transiciones suaves

### Estructura del Frontend

```
frontend/
├── index.html              # Entry point HTML
├── package.json            # Dependencias (React, Vite)
├── vite.config.js          # Configuración de Vite
├── app.js                  # Versión estática (standalone)
├── styles.css              # Estilos de la versión estática
└── src/
    ├── main.jsx            # Punto de entrada React
    ├── App.jsx             # Componente principal + Landing page
    ├── App.css             # Estilos globales (dark navy + orange)
    ├── context/
    │   └── AppContext.jsx  # Estado global + simulaciones blockchain
    ├── data/
    │   └── mockData.js     # Datos mock para todas las entidades
    └── components/
        ├── Dashboard.jsx
        ├── Licitaciones.jsx
        ├── Proveedores.jsx
        ├── Propuestas.jsx
        ├── Hitos.jsx
        ├── Pagos.jsx
        ├── Eventos.jsx
        ├── Oraculos.jsx
        ├── Modal.jsx       # Componente reutilizable de modal
        └── Toast.jsx       # Notificaciones toast
```

---

## 💻 Smart Contract — Uso

### Interacción Programática

```javascript
// 1. Crear una Licitación (Solo Admin)
await contrato.crearLicitacion(
  "Construcción de Puente en Lima",
  "Puente vehicular de 500m",
  ethers.parseEther("50"),  // 50 ETH
  30                         // 30 días
);

// 2. Registrar un Proveedor (Oráculo Software)
await contrato.registrarProveedor("0xProveedorAddress");

// 3. Presentar Propuesta (Proveedor Registrado)
await contrato.presentarPropuesta(
  1,                          // ID licitación
  ethers.parseEther("45"),    // Monto
  "QmXYZ123...",              // Hash IPFS
  120                         // Días estimados
);

// 4. Adjudicar Licitación (Oráculo Humano)
await contrato.adjudicarLicitacion(1, "0xGanadorAddress");

// 5. Registrar Hito (Oráculo Hardware)
await contrato.registrarHito(1, "Fase 1: Excavación", ethers.parseEther("10"));

// 6. Completar Hito con Validación IoT
await contrato.completarHito(1, 1, true);

// 7. Liberar Pago (Oráculo Salida)
await contrato.liberarPago(1, 1);
```

---

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Con cobertura de código
npm run test:coverage

# Con reporte de gas
REPORT_GAS=true npm test
```

### Tests Incluidos

- ✅ Despliegue del contrato
- ✅ Registro de proveedores (Oráculo Software)
- ✅ Creación de licitaciones
- ✅ Presentación de propuestas
- ✅ Adjudicación (Oráculo Humano)
- ✅ Gestión de hitos (Oráculo Hardware)
- ✅ Liberación de pagos (Oráculo Salida)
- ✅ Control de acceso y validaciones de estado

---

## 🌐 Deployment

### Red Local (Desarrollo)

```bash
# Terminal 1 — Nodo local
npm run node

# Terminal 2 — Desplegar contratos
npm run deploy:local
```

### Testnet Sepolia

```bash
# Configurar SEPOLIA_RPC_URL en .env
npm run deploy:sepolia

# Verificar en Etherscan
npx hardhat verify --network sepolia DIRECCION_CONTRATO "1000000000000000000000"
```

---

## 📁 Estructura del Proyecto

```
PeruGobiernoContrataciones/
├── contracts/                       # Smart Contracts (Solidity)
│   ├── LicitacionPublica.sol       # Contrato principal (~600 líneas)
│   ├── interfaces/
│   │   └── ILicitacion.sol         # Interfaz del contrato
│   └── libraries/
│       ├── SafeMath.sol            # Operaciones matemáticas seguras
│       └── Address.sol             # Utilidades de direcciones
│
├── scripts/                         # Scripts de deployment
│   ├── deploy.js                   # Script principal de despliegue
│   └── deployConfig.js             # Configuración de despliegue
│
├── tests/                           # Tests automatizados
│   ├── LicitacionPublica.test.js   # Suite completa de tests
│   └── data/
│       └── mockData.json           # Datos de prueba
│
├── frontend/                        # Frontend React + Vite
│   ├── src/                        # Código fuente React
│   │   ├── App.jsx                 # Componente principal
│   │   ├── App.css                 # Estilos globales
│   │   ├── context/AppContext.jsx  # Estado global
│   │   ├── data/mockData.js        # Datos mock
│   │   └── components/             # 10 componentes React
│   ├── app.js                      # Versión estática (standalone)
│   ├── styles.css                  # Estilos versión estática
│   ├── package.json                # Dependencias frontend
│   └── vite.config.js              # Configuración Vite
│
├── hardhat.config.js                # Configuración de Hardhat
├── package.json                     # Dependencias raíz + scripts
├── .env.example                     # Plantilla de variables de entorno
├── .gitignore                       # Archivos ignorados por Git
└── README.md                        # Este archivo
```

---

## 🛠️ Tecnologías Utilizadas

### Blockchain
| Tecnología | Versión | Uso |
|-----------|---------|-----|
| Solidity | 0.8.20 | Smart contracts |
| Ethereum | — | Red blockchain |
| OpenZeppelin | 5.0.1 | Contratos seguros |
| Ethers.js | 6.9.2 | Interacción blockchain |

### Frontend
| Tecnología | Versión | Uso |
|-----------|---------|-----|
| React | 18 | UI componentes |
| Vite | 6 | Build tool + dev server |
| CSS3 | — | Animaciones, glassmorphism |

### Desarrollo
| Herramienta | Uso |
|------------|-----|
| Hardhat | Framework de desarrollo y testing |
| Chai + Mocha | Tests automatizados |
| Hardhat Gas Reporter | Análisis de costos |
| Solidity Coverage | Cobertura de código |

---

## 🎓 Casos de Uso

### Ejemplo: Construcción de Carretera Ica-Nazca

**Presupuesto**: 150 ETH (≈ S/ 2,775,000)

| Hito | % | Oráculo |
|------|---|---------|
| Movimiento de tierras | 15% | Hardware (GPS, básculas) |
| Pavimentación | 40% | Hardware (drones) + Humano |
| Señalización | 15% | Humano (supervisores) |
| Obras de arte | 20% | Hardware + Humano |
| Entrega final | 10% | Humano (consenso) |

---

## 📚 Referencias Académicas

- Silva Carrasco, I. (2023). "Oráculos en blockchain: Su importancia y casos de uso". UCM.
- ECOS (2025). "Oráculos blockchain: funcionamiento, tipos e importancia".
- CodeCrypto Academy (2024). "Tipos de datos en Solidity".
- Molina Medina, J. (2025). "Tecnología Blockchain en las eSIMs".
- Documentación oficial de Solidity y OpenZeppelin.

---

## 📄 Licencia

MIT License — Ver archivo `LICENSE` para detalles.

---

## 👥 Autores

**UNMSM — Finanzas de la Gestión**
**Ciclo Verano 2026-0**

Proyecto Final: *Implementación de tecnología Blockchain en las Contrataciones del Estado para mejorar la Eficiencia Institucional y reducir el Riesgo País en el Perú*

---

## 🔮 Roadmap

- [x] Smart contract con ciclo completo de licitación
- [x] Sistema de 4 oráculos integrado
- [x] Suite de tests automatizados
- [x] Frontend React con simulación blockchain
- [x] Dashboard interactivo con 8 módulos
- [x] Conexión MetaMask
- [ ] API REST para consultas externas
- [ ] Integración real con SIAF/SEACE/SUNAT
- [ ] Sistema de reputación de proveedores
- [ ] Migración a Layer 2 (Polygon/Optimism)
- [ ] App móvil para supervisores de obra

---

<div align="center">

**⭐ Si este proyecto te fue útil, dale una estrella en GitHub ⭐**

Hecho con ❤️ para mejorar la transparencia en las contrataciones públicas del Perú 🇵🇪

</div>
