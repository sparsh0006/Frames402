# Frame Wars - Stylus Smart Contract

Rust-based smart contract for photo battles on Arbitrum.

## Features

- Create daily themed battles
- Submit photos with entry fee
- Place bets on photos
- Automatic winner determination
- Proportional prize distribution

## Development

### Prerequisites

- Rust 1.70+
- Cargo Stylus CLI

### Install Stylus CLI

\`\`\`bash
cargo install cargo-stylus
\`\`\`

### Check Contract

\`\`\`bash
cargo stylus check
\`\`\`

### Deploy to Arbitrum Sepolia

\`\`\`bash
cargo stylus deploy \\
  --private-key=<YOUR_PRIVATE_KEY> \\
  --endpoint=https://sepolia-rollup.arbitrum.io/rpc
\`\`\`

### Test Locally

\`\`\`bash
cargo test
\`\`\`

## Contract Functions

### Admin Functions
- \`createBattle(theme, duration)\` - Create new battle
- \`resolveBattle(battleId)\` - Resolve and determine winner

### User Functions
- \`submitPhoto(battleId, ipfsHash)\` - Submit photo (payable)
- \`placeBet(photoId)\` - Bet on photo (payable)
- \`claimWinnings(battleId)\` - Claim prize

### View Functions
- \`getBattle(battleId)\` - Get battle details
- \`getPhoto(photoId)\` - Get photo details
- \`getBattleCount()\` - Total battles
- \`getPhotoCount()\` - Total photos

## Gas Optimization

Stylus contracts use Rust for 10-100x cheaper gas than Solidity:
- Efficient memory management
- No ABI encoding overhead
- Optimized storage layout

## License

MIT
\`\`\`

---

## Quick Setup Commands
```bash
# 1. Create all config files at once
cd frame-wars

# Create .gitignore
cat > .gitignore << 'EOF'
# (paste content from above)
EOF

# Create Next.js config
cat > frontend/next.config.js << 'EOF'
// (paste content from above)
EOF

# Create Tailwind config
cat > frontend/tailwind.config.js << 'EOF'
// (paste content from above)
EOF

# Create PostCSS config
cat > frontend/postcss.config.js << 'EOF'
// (paste content from above)
EOF

# Create Cargo.toml
cat > contracts/Cargo.toml << 'EOF'
# (paste content from above)
EOF

# Create contract README
cat > contracts/README.md << 'EOF'
# (paste content from above)
EOF

# Make setup script executable
chmod +x setup.sh
```

---

All done! You now have all configuration files needed. 🎉