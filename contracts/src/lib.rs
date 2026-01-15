#![cfg_attr(not(feature = "export-abi"), no_main)]
extern crate alloc;

use alloc::{string::String, vec::Vec};
use stylus_sdk::{
    alloy_primitives::{Address, U256},
    alloy_sol_types::sol,
    block, call::Call, evm, msg,
    prelude::*,
};

/* ═══════════════════════════════════════════════════════
 * EVENTS
 * ═══════════════════════════════════════════════════════ */

sol! {
    event BattleCreated(uint256 indexed battle_id, string theme, uint256 end_time);
    event PhotoSubmitted(uint256 indexed battle_id, uint256 photo_id, address submitter, string ipfs_hash);
    event BetPlaced(uint256 indexed battle_id, uint256 photo_id, address better, uint256 amount);
    event BattleResolved(uint256 indexed battle_id, uint256 winning_photo_id, uint256 total_pot);
    event WinningsClaimed(uint256 indexed battle_id, address winner, uint256 amount);
    event FeesWithdrawn(address indexed owner, uint256 amount);
}

/* ═══════════════════════════════════════════════════════
 * STORAGE
 * ═══════════════════════════════════════════════════════ */

sol_storage! {
    #[entrypoint]
    pub struct FrameWars {
        address owner;
        uint256 platform_fee_bps;
        uint256 accumulated_fees;

        uint256 battle_count;
        uint256 photo_count;

        mapping(uint256 => Battle) battles;
        mapping(uint256 => Photo) photos;

        mapping(uint256 => uint256[]) battle_photos;
        mapping(uint256 => uint256) photo_total_bets;
        mapping(uint256 => mapping(address => uint256)) photo_bets;
        mapping(uint256 => mapping(address => bool)) claimed;

        mapping(address => UserStats) user_stats;
    }

    pub struct Battle {
        uint256 id;
        string theme;
        uint256 start_time;
        uint256 end_time;
        bool resolved;
        uint256 winning_photo_id;
        uint256 total_pot;
        uint256 entry_fee;
    }

    pub struct Photo {
        uint256 id;
        uint256 battle_id;
        address submitter;
        string ipfs_hash;
    }

    pub struct UserStats {
        uint256 battles_won;
        uint256 total_winnings;
    }
}

/* ═══════════════════════════════════════════════════════
 * CONSTANTS
 * ═══════════════════════════════════════════════════════ */

const MIN_ENTRY_FEE: u128 = 1_000_000_000_000_000; // 0.001 ETH
const MIN_BET: u128 = 1_000_000_000_000_000;       // 0.001 ETH
const DEFAULT_BATTLE_DURATION: u64 = 86_400;       // 24 hours

/* ═══════════════════════════════════════════════════════
 * EXTERNAL API (RUST STYLE - snake_case)
 * ═══════════════════════════════════════════════════════ */

#[external]
impl FrameWars {

    /* ───── INITIALIZATION ───── */

    pub fn init(&mut self) -> Result<(), Vec<u8>> {
        if self.owner.get() != Address::ZERO {
            return Err(b"Already initialized".to_vec());
        }
        self.owner.set(msg::sender());
        self.platform_fee_bps.set(U256::from(500)); // 5%
        Ok(())
    }

    /* ───── ADMIN FUNCTIONS ───── */

    /// Create a new photo battle
    /// Automatically converts to: createBattle() in ABI
    pub fn create_battle(&mut self, theme: String, duration: U256) -> Result<U256, Vec<u8>> {
        if msg::sender() != self.owner.get() {
            return Err(b"Only owner".to_vec());
        }

        let id = self.battle_count.get() + U256::from(1);
        self.battle_count.set(id);

        let start = U256::from(block::timestamp());
        let end = start + if duration == U256::ZERO {
            U256::from(DEFAULT_BATTLE_DURATION)
        } else {
            duration
        };

        let mut b = self.battles.setter(id);
        b.id.set(id);
        b.theme.set_str(&theme);
        b.start_time.set(start);
        b.end_time.set(end);
        b.entry_fee.set(U256::from(MIN_ENTRY_FEE));

        evm::log(BattleCreated { battle_id: id, theme, end_time: end });
        Ok(id)
    }

    /// Resolve battle and determine winner
    /// Automatically converts to: resolveBattle() in ABI
    pub fn resolve_battle(&mut self, battle_id: U256) -> Result<(), Vec<u8>> {
        if msg::sender() != self.owner.get() {
            return Err(b"Only owner".to_vec());
        }

        let photos = self.battle_photos.getter(battle_id);
        let mut winner = U256::ZERO;
        let mut max = U256::ZERO;

        for i in 0..photos.len() {
            let id = photos.get(i).unwrap().get();
            let total = self.photo_total_bets.get(id);
            if total > max {
                max = total;
                winner = id;
            }
        }

        let mut b = self.battles.setter(battle_id);
        b.resolved.set(true);
        b.winning_photo_id.set(winner);

        evm::log(BattleResolved {
            battle_id,
            winning_photo_id: winner,
            total_pot: b.total_pot.get()
        });

        Ok(())
    }

    /// Withdraw accumulated platform fees
    /// Automatically converts to: withdrawFees() in ABI
    pub fn withdraw_fees(&mut self) -> Result<(), Vec<u8>> {
        if msg::sender() != self.owner.get() {
            return Err(b"Only owner".to_vec());
        }

        let amt = self.accumulated_fees.get();
        self.accumulated_fees.set(U256::ZERO);
        let _ = Call::new_in(self).value(amt).call(self.owner.get(), &[]);

        evm::log(FeesWithdrawn { owner: self.owner.get(), amount: amt });
        Ok(())
    }

    /* ───── USER FUNCTIONS ───── */

    /// Submit a photo to a battle (payable)
    /// Automatically converts to: submitPhoto() in ABI
    #[payable]
    pub fn submit_photo(&mut self, battle_id: U256, ipfs: String) -> Result<U256, Vec<u8>> {
        let value = msg::value();
        let battle = self.battles.getter(battle_id);

        if battle.id.get() != battle_id || battle.resolved.get() {
            return Err(b"Invalid battle".to_vec());
        }
        if value < battle.entry_fee.get() {
            return Err(b"Entry fee too low".to_vec());
        }

        let id = self.photo_count.get() + U256::from(1);
        self.photo_count.set(id);

        let mut p = self.photos.setter(id);
        p.id.set(id);
        p.battle_id.set(battle_id);
        p.submitter.set(msg::sender());
        p.ipfs_hash.set_str(&ipfs);

        let mut list = self.battle_photos.setter(battle_id);
        let len = list.len();
        list.grow(len + 1);
        list.setter(len).unwrap().set(id);

        let mut b = self.battles.setter(battle_id);
        b.total_pot.set(b.total_pot.get() + value);

        evm::log(PhotoSubmitted { 
            battle_id, 
            photo_id: id, 
            submitter: msg::sender(), 
            ipfs_hash: ipfs 
        });
        Ok(id)
    }

    /// Place a bet on a photo (payable)
    /// Automatically converts to: placeBet() in ABI
    #[payable]
    pub fn place_bet(&mut self, photo_id: U256) -> Result<(), Vec<u8>> {
        let value = msg::value();
        if value < U256::from(MIN_BET) {
            return Err(b"Bet too small".to_vec());
        }

        let photo = self.photos.getter(photo_id);
        let battle_id = photo.battle_id.get();
        let battle = self.battles.getter(battle_id);

        if battle.resolved.get() {
            return Err(b"Battle resolved".to_vec());
        }

        let mut bet = self.photo_bets.setter(photo_id).setter(msg::sender());
        bet.set(bet.get() + value);

        self.photo_total_bets.setter(photo_id)
            .set(self.photo_total_bets.get(photo_id) + value);

        self.battles.setter(battle_id)
            .total_pot.set(battle.total_pot.get() + value);

        evm::log(BetPlaced { 
            battle_id, 
            photo_id, 
            better: msg::sender(), 
            amount: value 
        });
        Ok(())
    }

    /// Claim winnings after battle resolution
    /// Automatically converts to: claimWinnings() in ABI
    pub fn claim_winnings(&mut self, battle_id: U256) -> Result<(), Vec<u8>> {
        let user = msg::sender();
        if self.claimed.getter(battle_id).get(user) {
            return Err(b"Already claimed".to_vec());
        }

        let battle = self.battles.getter(battle_id);
        if !battle.resolved.get() {
            return Err(b"Battle not resolved".to_vec());
        }

        let photo_id = battle.winning_photo_id.get();
        let pot = battle.total_pot.get();

        let fee = (pot * self.platform_fee_bps.get()) / U256::from(10_000);
        let prize = pot - fee;

        self.accumulated_fees.set(self.accumulated_fees.get() + fee);

        let bet = self.photo_bets.getter(photo_id).get(user);
        let total_bets = self.photo_total_bets.get(photo_id);
        let photo = self.photos.getter(photo_id);

        let payout = if user == photo.submitter.get() {
            prize / U256::from(10)
        } else if total_bets > U256::ZERO {
            (prize * bet) / total_bets
        } else {
            U256::ZERO
        };

        self.claimed.setter(battle_id).setter(user).set(true);

        if payout > U256::ZERO {
            let _ = Call::new_in(self).value(payout).call(user, &[]);
            
            let mut stats = self.user_stats.setter(user);
            stats.battles_won.set(stats.battles_won.get() + U256::from(1));
            stats.total_winnings.set(stats.total_winnings.get() + payout);

            evm::log(WinningsClaimed { battle_id, winner: user, amount: payout });
        }

        Ok(())
    }

    /* ───── VIEW FUNCTIONS ───── */

    /// Get total number of battles
    /// Automatically converts to: getBattleCount() in ABI
    pub fn get_battle_count(&self) -> U256 {
        self.battle_count.get()
    }

    /// Get total number of photos
    /// Automatically converts to: getPhotoCount() in ABI
    pub fn get_photo_count(&self) -> U256 {
        self.photo_count.get()
    }

    /// Get battle details
    /// Returns: (theme, startTime, endTime, resolved, winningPhotoId, totalPot)
    /// Automatically converts to: getBattle() in ABI
    pub fn get_battle(&self, battle_id: U256) -> Result<(String, U256, U256, bool, U256, U256), Vec<u8>> {
        let b = self.battles.getter(battle_id);
        
        if b.id.get() != battle_id {
            return Err(b"Battle does not exist".to_vec());
        }

        Ok((
            b.theme.get_string(),
            b.start_time.get(),
            b.end_time.get(),
            b.resolved.get(),
            b.winning_photo_id.get(),
            b.total_pot.get(),
        ))
    }

    /// Get photo details
    /// Returns: (battleId, submitter, ipfsHash, totalBets)
    /// Automatically converts to: getPhoto() in ABI
    pub fn get_photo(&self, photo_id: U256) -> Result<(U256, Address, String, U256), Vec<u8>> {
        let p = self.photos.getter(photo_id);
        
        if p.id.get() != photo_id {
            return Err(b"Photo does not exist".to_vec());
        }

        Ok((
            p.battle_id.get(),
            p.submitter.get(),
            p.ipfs_hash.get_string(),
            self.photo_total_bets.get(photo_id),
        ))
    }

    /// Get user's bet amount on a photo
    /// Automatically converts to: getUserBet() in ABI
    pub fn get_user_bet(&self, photo_id: U256, user: Address) -> U256 {
        self.photo_bets.getter(photo_id).get(user)
    }
}