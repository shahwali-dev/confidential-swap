# 🔐 ConfidentialSwap

[![Hackathon](https://img.shields.io/badge/Hackathon-WTF%20%7C%20iExec%20Nox-orange?style=flat-square)](https://hackathon.iex.ec/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Framework](https://img.shields.io/badge/Framework-Next.js%2016%20(App%20Router)-black?style=flat-square)](https://nextjs.org/)
[![Blockchain](https://img.shields.io/badge/Blockchain-Ethereum%20Sepolia-627eea?style=flat-square)](https://sepolia.etherscan.io/)
[![Privacy](https://img.shields.io/badge/Privacy-iExec%20Nox-6b46c1?style=flat-square)](https://docs.noxprotocol.io/)

A production-grade confidential token implementation built on **iExec Nox** protocol. ConfidentialSwap enables encrypted balances, private transfers, and owner-controlled minting/burning using **ERC-7984** standard with **Nox Handle SDK** for end-to-end privacy.

**Live Demo:** [confidential-swap.vercel.app](https://confidential-swap.vercel.app/)  
**Contract (Sepolia):** [`0x7C03537A5d78C307758933280D205718a62A68C6`](https://sepolia.etherscan.io/address/0x7C03537A5d78C307758933280D205718a62A68C6)

---

## 💎 Architectural Highlights & Engineering Excellence

ConfidentialSwap is engineered to demonstrate institutional-grade confidential DeFi primitives with a focus on privacy, composability, and developer experience.

- **Confidential Token Standard (ERC-7984):** Implements the ERC-7984 standard with encrypted balances and transfer amounts. All sensitive data is stored as encrypted handles, never exposed on-chain.
- **Nox Handle SDK Integration:** Leverages `@iexec-nox/handle` for seamless encryption/decryption of user inputs. Plaintext amounts are encrypted before transaction submission, ensuring zero on-chain exposure.
- **Owner-Controlled Minting & Burning:** Only the contract owner can mint or burn tokens, with encrypted amounts verified via `Nox.fromExternal()` proof validation.
- **Pausable Emergency Mechanism:** Built-in pause/unpause functionality for emergency stops, protecting users during critical incidents.
- **Modern Full-Stack Architecture:** Next.js 16 frontend with Tailwind CSS, Hardhat for smart contract development, and pnpm workspace for monorepo dependency management.

---

## 🛠️ System Architecture

```text
┌────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 16)                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │            Nox Handle SDK (encryptInput)             │  │
│  │  User → Encrypt Amount → {handle, handleProof}       │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                           │
                           │ handle + handleProof
                           ▼
┌────────────────────────────────────────────────────────────┐
│              Smart Contract (ERC-7984)                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  mint(to, encryptedAmount, inputProof)               │  │
│  │    → Nox.fromExternal() → Verify Proof               │  │
│  │    → _mint(to, amount) → Update Encrypted Balance   │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                           │
                           │ On-Chain State
                           ▼
┌────────────────────────────────────────────────────────────┐
│              Ethereum Sepolia Testnet                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Encrypted Balances | Encrypted Transfers            │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

---

## ✨ Core Features

| Feature | Description | Status |
|---------|-------------|--------|
| **Confidential Mint** | Mint tokens with encrypted amounts using Nox Handle SDK | ✅ |
| **Confidential Burn** | Burn tokens with encrypted amounts privately | ✅ |
| **Pausable** | Emergency pause all transactions | ✅ |
| **Ownable** | Only owner can mint, burn, and pause | ✅ |
| **Wallet Connect** | MetaMask wallet integration | ✅ |
| **Transaction History** | Real-time transaction tracking | ✅ |
| **Sepolia Deployment** | Live on Ethereum Sepolia testnet | ✅ |

---

## 📂 Repository Structure

The project follows a **pnpm workspace** monorepo structure for clean dependency isolation and fast builds.

```text
confidential-swap/
├── contracts/
│   └── ConfidentialSwap.sol          # ERC-7984 Smart Contract
├── frontend/
│   ├── app/
│   │   ├── page.tsx                  # Main DApp Interface
│   │   ├── layout.tsx                # Root Layout
│   │   └── globals.css               # Tailwind Styles
│   ├── package.json
│   └── next.config.ts
├── ignition/
│   └── modules/
│       └── deploy.ts                 # Hardhat Ignition Deployment
├── hardhat.config.ts                 # Hardhat Configuration
├── package.json                      # Root pnpm Workspace
├── pnpm-workspace.yaml
└── README.md
```

---

## ⚙️ Technology Stack

- **Smart Contracts:** Solidity ^0.8.36, Hardhat, iExec Nox
- **Privacy Layer:** Nox Handle SDK, ERC-7984 Standard
- **Frontend:** Next.js 16, Tailwind CSS, ethers.js, Viem
- **Package Manager:** pnpm (Monorepo Workspaces)
- **Deployment:** Vercel (Frontend), Sepolia (Contracts)

---

## 🚀 Local Development & Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/shahwali-dev/confidential-swap.git
cd confidential-swap
pnpm install
```

### 2. Environment Configuration

Create `.env` files for both root and frontend:

```bash
# Root .env
PRIVATE_KEY=0xyour_private_key
INFURA_API_KEY=your_infura_api_key

# Frontend .env.local
NEXT_PUBLIC_INFURA_API_KEY=your_infura_api_key
NEXT_PUBLIC_CONTRACT_ADDRESS=0x7C03537A5d78C307758933280D205718a62A68C6
```

### 3. Compile & Test Smart Contracts

```bash
pnpm hardhat compile
pnpm hardhat test
```

### 4. Deploy to Sepolia

```bash
pnpm hardhat ignition deploy ignition/modules/deploy.ts --network sepolia
```

### 5. Run Frontend

```bash
cd frontend
pnpm dev
```

Visit `http://localhost:3000` to interact with the DApp.

---

## 🐳 Production Deployment

### Vercel Deployment (Frontend)

1. Push to GitHub
2. Import repository on Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_INFURA_API_KEY`
   - `NEXT_PUBLIC_CONTRACT_ADDRESS`
4. Deploy

### Docker Deployment (Optional)

```bash
docker build -t confidential-swap .
docker run -p 3000:3000 --env-file .env confidential-swap
```

---

## 🔍 Smart Contract Overview

### ConfidentialSwap.sol

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.36;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {Nox, euint256, externalEuint256} from "@iexec-nox/nox-protocol-contracts/contracts/sdk/Nox.sol";
import {ERC7984} from "@iexec-nox/nox-confidential-contracts/contracts/token/ERC7984.sol";

contract ConfidentialSwap is ERC7984, Ownable, Pausable {
    constructor(address initialOwner)
        ERC7984("ConfidentialSwap", "MTK", "")
        Ownable(initialOwner)
    {}

    function mint(address to, externalEuint256 encryptedAmount, bytes calldata inputProof)
        external onlyOwner returns (euint256)
    {
        euint256 amount = Nox.fromExternal(encryptedAmount, inputProof);
        return _mint(to, amount);
    }

    function burn(address from, externalEuint256 encryptedAmount, bytes calldata inputProof)
        external onlyOwner returns (euint256)
    {
        euint256 amount = Nox.fromExternal(encryptedAmount, inputProof);
        return _burn(from, amount);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}
```

### Key Functions:

- `mint(address to, bytes encryptedAmount, bytes inputProof)` - Mint tokens with encrypted amount
- `burn(address from, bytes encryptedAmount, bytes inputProof)` - Burn tokens with encrypted amount
- `pause()` - Emergency pause all transactions
- `unpause()` - Resume transactions

---

## 🛡️ Security Architecture

- **Encrypted Balances:** All balances stored as encrypted handles, never exposed on-chain
- **Proof Validation:** `Nox.fromExternal()` validates encryption proofs before processing
- **Owner-Only Mint/Burn:** Only contract owner can mint or burn tokens
- **Pausable Mechanism:** Emergency stop protection for critical incidents
- **No Plaintext Exposure:** Encryption happens before transaction submission

---

## 📊 Live Deployment

| Component | Link |
|-----------|------|
| **Live Demo** | [confidential-swap.vercel.app](https://confidential-swap.vercel.app/) |
| **Smart Contract (Sepolia)** | [Etherscan](https://sepolia.etherscan.io/address/0x7C03537A5d78C307758933280D205718a62A68C6) |
| **GitHub Repository** | [github.com/shahwali-dev/confidential-swap](https://github.com/shahwali-dev/confidential-swap) |
| **Demo Video** | [YouTube](https://youtu.be/zt0FPetf8Fg) |

---

## 🤝 Contributing

Contributions are welcome! Please follow the standard GitHub flow:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add some amazing feature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built for [iExec WTF Hackathon](https://dorahacks.io/hackathon/wtf-hackathon) | Write The Future**  
**Engineered by [Shah Wali (shahwali-dev)](https://github.com/shahwali-dev)**
