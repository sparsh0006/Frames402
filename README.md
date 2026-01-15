# Frame Wars 🎨⚔️

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Built with Next.js](https://img.shields.io/badge/Built%20with-Next.js%2015-black)](https://nextjs.org/)
[![Powered by Arbitrum](https://img.shields.io/badge/Powered%20by-Arbitrum-blue)](https://arbitrum.io/)
[![Stylus](https://img.shields.io/badge/Smart%20Contracts-Stylus%20Rust-orange)](https://docs.arbitrum.io/stylus/stylus-gentle-introduction)

> **Social Photo Battles with AI Judging on Arbitrum**
> 
> Bet on photos. Claude AI co-judges. Winner takes all. Built with Arbitrum Stylus + x402 micropayments.

[Live Demo](https://frame-wars.vercel.app) • [Documentation](#documentation) • [Report Bug](https://github.com/your-username/frame-wars/issues) • [Request Feature](https://github.com/your-username/frame-wars/issues)

---

## 📖 Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Configuration](#configuration)
- [Usage](#usage)
- [Architecture](#architecture)
- [Smart Contract](#smart-contract)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#acknowledgments)

---

## 🎯 About

**Frame Wars** brings social prediction markets to Arbitrum, combining photo competitions with AI judging and instant micropayments. Think of it as "Jpeg meets Arbitrum" with powerful enhancements.

### Why Frame Wars?

- ⚡ **10-100x Cheaper** - Rust smart contracts via Arbitrum Stylus
- 💸 **Instant Payments** - x402 protocol with ~2 second USDC settlement
- 🤖 **AI Co-Judging** - Claude analyzes every photo and provides commentary
- 🎨 **Consumer Focus** - Simple, fun, and actually usable
- 🏆 **Fair & Transparent** - All bets on-chain, provably fair winner selection

### How It Works

1. **Upload Photo** → Pay 0.01 USDC entry fee
2. **AI Analysis** → Claude instantly rates your photo (0-10) with commentary
3. **Community Bets** → Users bet on photos they think will win
4. **Battle Resolves** → Photo with most total bets wins after 24h
5. **Winners Paid** → 95% of pot distributed proportionally to winning betters

---

## ✨ Features

### Core Functionality
- 📸 **Daily Photo Battles** - Themed competitions with 24-hour duration
- 🎨 **Photo Submissions** - Upload to IPFS with instant AI analysis
- 💰 **Betting System** - Place bets on your favorite photos
- 🏆 **Automatic Resolution** - Smart contract determines winner
- 💵 **Prize Distribution** - Proportional payouts to winners

### AI Integration
- 🤖 **Claude Vision API** - Analyzes photo quality, composition, creativity
- ⭐ **0-10 Scoring** - Objective rating system
- 💬 **Commentary** - Entertaining AI-generated feedback
- 🔥 **Vibe Checks** - "Legendary", "Based", "Mid", "Cringe" categories

### Technical Features
- ⚡ **Stylus Smart Contracts** - Rust-based for gas optimization
- 💸 **x402 Micropayments** - HTTP 402 Payment Required standard
- 🔗 **IPFS Storage** - Decentralized photo hosting via Pinata
- 🔐 **Web3 Wallet** - MetaMask integration with Arbitrum Sepolia
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile

---

## 🛠 Tech Stack

### Blockchain
- **Arbitrum Stylus** - L2 scaling solution with Rust smart contracts
- **Arbitrum Sepolia** - Testnet for development
- **ethers.js v6** - Ethereum JavaScript library

### Backend
- **Node.js 18+** - JavaScript runtime
- **Express.js** - Web framework
- **x402 Protocol** - Micropayment handling
- **Anthropic Claude** - AI vision model
- **Pinata** - IPFS pinning service

### Frontend
- **Next.js 15** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS 3** - Utility-first CSS
- **Lucide React** - Icon library
- **React Hot Toast** - Notifications

### Development Tools
- **Cargo Stylus** - Rust smart contract tooling
- **Nodemon** - Development server
- **ESLint** - Code linting

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.0 or higher ([Download](https://nodejs.org/))
- **npm** 9.0 or higher (comes with Node.js)
- **Rust** 1.70+ (for contract development) ([Install](https://rustup.rs/))
- **MetaMask** browser extension ([Install](https://metamask.io/))
- **Git** ([Download](https://git-scm.com/))

You'll also need:

- Arbitrum Sepolia testnet ETH ([Faucet](https://faucet.quicknode.com/arbitrum/sepolia))
- Pinata API key ([Sign up](https://app.pinata.cloud/))
- Anthropic API key ([Sign up](https://console.anthropic.com/))

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-username/frame-wars.git
cd frame-wars
```

2. **Install backend dependencies**

```bash
cd backend
npm install
```

3. **Install frontend dependencies**

```bash
cd ../frontend
npm install
```

4. **Run the setup script** (optional)

```bash
chmod +x setup.sh
./setup.sh
```

### Configuration

#### Backend Configuration

1. Create environment file:

```bash
cd backend
cp .env.example .env
```

2. Edit `.env` with your values:

```env
# Server
PORT=5000
NODE_ENV=development

# Arbitrum
ARBITRUM_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc
CONTRACT_ADDRESS=0x... # Your deployed contract address
PRIVATE_KEY=0x... # Your wallet private key (KEEP SECRET!)

# IPFS (Pinata)
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key

# Claude AI
ANTHROPIC_API_KEY=sk-ant-your-key-here

# x402 Protocol
X402_WALLET_ADDRESS=0x... # Payment recipient address
X402_PAYMENT_THRESHOLD=0.01
```

#### Frontend Configuration

1. Create environment file:

```bash
cd frontend
cp .env.local.example .env.local
```

2. Edit `.env.local` with your values:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CONTRACT_ADDRESS=0x... # Same as backend
NEXT_PUBLIC_ARBITRUM_RPC=https://sepolia-rollup.arbitrum.io/rpc
NEXT_PUBLIC_CHAIN_ID=421614
```

#### Deploy Smart Contract

**Option 1: Using Remix IDE (Recommended)**

1. Go to [remix.ethereum.org](https://remix.ethereum.org)
2. Install the Arbitrum Stylus plugin
3. Create a new file `FrameWars.rs` and paste the contract code
4. Click "Compile" then "Deploy to Arbitrum Sepolia"
5. Confirm in MetaMask
6. Copy the deployed contract address

**Option 2: Using Cargo Stylus CLI**

```bash
cd contracts

# Install Stylus CLI
cargo install cargo-stylus

# Check contract
cargo stylus check

# Deploy to Arbitrum Sepolia
cargo stylus deploy \
  --private-key=<YOUR_PRIVATE_KEY> \
  --endpoint=https://sepolia-rollup.arbitrum.io/rpc
```

Save the contract address and update your `.env` files!

---

## 💻 Usage

### Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

### Create Your First Battle

1. **Via API** (for testing):
```bash
curl -X POST http://localhost:5000/api/battles \
  -H "Content-Type: application/json" \
  -d '{"theme":"Best AI Meme","duration":86400}'
```

2. **Via Smart Contract**:
```javascript
// Using ethers.js
await contract.createBattle("Best AI Meme", 86400);
```

### Submit a Photo

1. Connect your MetaMask wallet
2. Switch to Arbitrum Sepolia network
3. Navigate to an active battle
4. Click "Submit Photo"
5. Upload your image
6. Approve the 0.01 USDC payment in MetaMask
7. Wait for Claude AI analysis

### Place a Bet

1. Browse photos in an active battle
2. Click on a photo you like
3. Choose your bet amount (min 0.001 USDC)
4. Click "Place Bet"
5. Approve the payment in MetaMask
6. Your bet is confirmed!

---

## 🏗 Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────┐
│                  Frontend (Next.js 15)                   │
│  • Battle list & detail pages                           │
│  • Photo upload & betting UI                            │
│  • Web3 wallet integration                              │
│  • Real-time updates                                    │
└─────────────────────────────────────────────────────────┘
                          │
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Backend   │  │   Stylus    │  │  Claude AI  │
│   Express   │  │  Contract   │  │   Vision    │
├─────────────┤  ├─────────────┤  ├─────────────┤
│• REST API   │  │• Battle mgmt│  │• Photo rate │
│• x402 pay   │  │• Photo store│  │• Commentary │
│• IPFS upload│  │• Bet track  │  │• 0-10 score │
│• AI judge   │  │• Winner calc│  │• Categories │
└─────────────┘  └─────────────┘  └─────────────┘
```

### Project Structure

```
frame-wars/
├── backend/              # Express API server
│   ├── src/
│   │   ├── config/      # Configuration & constants
│   │   ├── services/    # Business logic (IPFS, AI, Contract, x402)
│   │   ├── routes/      # API endpoints
│   │   └── middleware/  # Request interceptors
│   └── package.json
├── frontend/            # Next.js application
│   ├── src/
│   │   ├── app/        # Pages & layouts
│   │   ├── components/ # React components
│   │   ├── lib/        # Utilities & helpers
│   │   └── styles/     # CSS & Tailwind
│   └── package.json
└── contracts/          # Stylus smart contract
    ├── src/
    │   └── lib.rs     # Rust contract code
    └── Cargo.toml
```

---

## 📜 Smart Contract

### Contract Functions

**Admin Functions:**
- `createBattle(theme, duration)` - Create new photo battle
- `resolveBattle(battleId)` - Determine winner and finalize

**User Functions:**
- `submitPhoto(battleId, ipfsHash)` - Submit photo with entry fee (payable)
- `placeBet(photoId)` - Bet on a photo (payable)
- `claimWinnings(battleId)` - Claim proportional prize share

**View Functions:**
- `getBattle(battleId)` - Get battle details
- `getPhoto(photoId)` - Get photo information
- `getUserBet(photoId, user)` - Get user's bet amount
- `getBattleCount()` - Total number of battles
- `getPhotoCount()` - Total number of photos

### Events

```solidity
event BattleCreated(uint256 indexed battleId, string theme, uint256 endTime)
event PhotoSubmitted(uint256 indexed battleId, uint256 photoId, address submitter, string ipfsHash)
event BetPlaced(uint256 indexed battleId, uint256 photoId, address better, uint256 amount)
event BattleResolved(uint256 indexed battleId, uint256 winningPhotoId, uint256 totalPot)
```

### Gas Optimization

Stylus contracts written in Rust offer significant gas savings:
- **10-100x cheaper** than equivalent Solidity
- Efficient memory management
- No ABI encoding overhead
- Optimized storage access patterns

---

## 🔌 API Reference

### Base URL
```
http://localhost:5000/api
```

### Battles

#### Get All Battles
```http
GET /battles
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "battles": [
    {
      "id": "1",
      "theme": "Best AI Meme",
      "startTime": "1704067200",
      "endTime": "1704153600",
      "resolved": false,
      "totalPot": "12.45"
    }
  ]
}
```

#### Get Battle Details
```http
GET /battles/:id
```

#### Create Battle (Admin)
```http
POST /battles
Content-Type: application/json

{
  "theme": "Epic Sunset Photos",
  "duration": 86400
}
```

### Photos

#### Submit Photo
```http
POST /photos/submit
Content-Type: multipart/form-data
Payment-Tx: 0x... (x402 payment proof)

{
  "battleId": "1",
  "photo": <file>
}
```

**Response:**
```json
{
  "success": true,
  "photo": {
    "photoId": "42",
    "ipfsHash": "QmX7fG...",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmX7fG...",
    "ai": {
      "score": 8.5,
      "commentary": "This hits different! Great composition.",
      "vibeCheck": "🔥 Legendary",
      "category": "epic"
    }
  }
}
```

#### Place Bet
```http
POST /photos/:id/bet
Content-Type: application/json
Payment-Tx: 0x... (x402 payment proof)

{
  "amount": "0.05"
}
```

#### Get Photo Details
```http
GET /photos/:id
```

---

## 🚀 Deployment

### Backend Deployment (Railway)

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login and initialize:
```bash
railway login
railway init
```

3. Set environment variables in Railway dashboard

4. Deploy:
```bash
railway up
```

### Frontend Deployment (Vercel)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
cd frontend
vercel
```

3. Add environment variables in Vercel dashboard

4. Redeploy:
```bash
vercel --prod
```

### Environment Variables for Production

**Backend (Railway):**
- Set all variables from `.env.example`
- Change `NODE_ENV=production`
- Update `FRONTEND_URL` to your Vercel URL

**Frontend (Vercel):**
- Set all variables from `.env.local.example`
- Update `NEXT_PUBLIC_API_URL` to your Railway URL

---

## 🤝 Contributing

Contributions are what make the open source community amazing! Any contributions you make are **greatly appreciated**.

### How to Contribute

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write clear commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

---

## 📄 License

Distributed under the MIT License. See `LICENSE` file for more information.

---

## 🙏 Acknowledgments

Special thanks to:

- **[Arbitrum](https://arbitrum.io/)** - For Stylus and L2 infrastructure
- **[Anthropic](https://www.anthropic.com/)** - For Claude AI vision capabilities
- **[Pinata](https://www.pinata.cloud/)** - For reliable IPFS pinning
- **[Coinbase](https://www.coinbase.com/)** - For x402 protocol inspiration
- **[Next.js](https://nextjs.org/)** - For the amazing React framework

Inspired by:
- **Jpeg** on Base - Social prediction markets
- **Polymarket** - Prediction market mechanics
- **Farcaster** - Decentralized social protocols

---

## 📞 Contact & Support

- **GitHub Issues**: [Report bugs](https://github.com/your-username/frame-wars/issues)
- **Twitter**: [@your_handle](https://twitter.com/your_handle)
- **Email**: your.email@example.com

---

## 🗺 Roadmap

- [x] MVP with photo battles
- [x] AI judging integration
- [x] x402 micropayments
- [ ] Mobile app (React Native)
- [ ] Multi-round tournaments
- [ ] NFT mints of winning photos
- [ ] Cross-chain expansion (Base, Optimism)
- [ ] DAO governance
- [ ] Farcaster integration

---

## 📊 Project Stats

![GitHub stars](https://img.shields.io/github/stars/your-username/frame-wars?style=social)
![GitHub forks](https://img.shields.io/github/forks/your-username/frame-wars?style=social)
![GitHub issues](https://img.shields.io/github/issues/your-username/frame-wars)
![GitHub pull requests](https://img.shields.io/github/issues-pr/your-username/frame-wars)

---

<div align="center">

**Built with ❤️ for the Arbitrum Hackathon**

[⬆ back to top](#frame-wars-)

</div># Frames402
