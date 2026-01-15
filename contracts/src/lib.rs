#![no_main]
extern crate alloc;

use alloc::{string::String, vec::Vec};
use stylus_sdk::{
    alloy_primitives::{Address, U256},
    block, call, msg,
    prelude::*,
};

/* ═══════════════════════════════════════
 * STORAGE
 * ═══════════════════════════════════════ */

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
}

/* ═══════════════════════════════════════
 * CONSTANTS
 * ═══════════════════════════════════════ */

const MIN_ENTRY_FEE: u128 = 1_000_000_000_000_000;
const MIN_BET: u128 = 1_000_000_000_000_000;
const DEFAULT_BATTLE_DURATION: u64 = 86_400;

/* ═══════════════════════════════════════
 * PUBLIC API
 * ═══════════════════════════════════════ */

#[public]
impl FrameWars {

    pub fn init(&mut self) -> Result<(), Vec<u8>> {
        if self.owner.get() != Address::ZERO {
            return Err(b"Already initialized".to_vec());
        }
        self.owner.set(msg::sender());
        self.platform_fee_bps.set(U256::from(500));
        Ok(())
    }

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

        Ok(id)
    }

    pub fn resolve_battle(&mut self, battle_id: U256) -> Result<(), Vec<u8>> {
        let photos = self.battle_photos.getter(battle_id);

        let mut winner = U256::ZERO;
        let mut max = U256::ZERO;

        for i in 0..photos.len() {
            let pid = photos.get(i).unwrap();
            let total = self.photo_total_bets.get(pid);
            if total > max {
                max = total;
                winner = pid;
            }
        }

        let mut b = self.battles.setter(battle_id);
        b.resolved.set(true);
        b.winning_photo_id.set(winner);

        Ok(())
    }

    pub fn withdraw_fees(&mut self) -> Result<(), Vec<u8>> {
        let owner = self.owner.get();
        if msg::sender() != owner {
            return Err(b"Only owner".to_vec());
        }

        let amt = self.accumulated_fees.get();
        self.accumulated_fees.set(U256::ZERO);

        call::call(
            call::Call::new_in(self).value(amt),
            owner,
            &[],
        )?;

        Ok(())
    }

    #[payable]
    pub fn submit_photo(&mut self, battle_id: U256, ipfs: String) -> Result<U256, Vec<u8>> {
        let value = msg::value();
        let entry_fee = self.battles.getter(battle_id).entry_fee.get();

        if value < entry_fee {
            return Err(b"Entry fee too low".to_vec());
        }

        let id = self.photo_count.get() + U256::from(1);
        self.photo_count.set(id);

Aavesh Bhai❤️, [15-01-2026 06:12]
let mut p = self.photos.setter(id);
        p.id.set(id);
        p.battle_id.set(battle_id);
        p.submitter.set(msg::sender());
        p.ipfs_hash.set_str(&ipfs);

        self.battle_photos
            .setter(battle_id)
            .grow()
            .set(id);

        let current_pot = self.battles.getter(battle_id).total_pot.get();
        self.battles
            .setter(battle_id)
            .total_pot
            .set(current_pot + value);

        Ok(id)
    }

    #[payable]
    pub fn place_bet(&mut self, photo_id: U256) -> Result<(), Vec<u8>> {
        let value = msg::value();
        if value < U256::from(MIN_BET) {
            return Err(b"Bet too small".to_vec());
        }

        let user = msg::sender();
        let battle_id = self.photos.getter(photo_id).battle_id.get();

        let prev_bet = self.photo_bets.getter(photo_id).get(user);
        self.photo_bets
            .setter(photo_id)
            .setter(user)
            .set(prev_bet + value);

        let total = self.photo_total_bets.get(photo_id);
        self.photo_total_bets
            .setter(photo_id)
            .set(total + value);

        let pot = self.battles.getter(battle_id).total_pot.get();
        self.battles
            .setter(battle_id)
            .total_pot
            .set(pot + value);

        Ok(())
    }

    pub fn claim_winnings(&mut self, battle_id: U256) -> Result<(), Vec<u8>> {
        let user = msg::sender();
        if self.claimed.getter(battle_id).get(user) {
            return Err(b"Already claimed".to_vec());
        }

        let battle = self.battles.getter(battle_id);
        if !battle.resolved.get() {
            return Err(b"Battle not resolved".to_vec());
        }

        let pot = battle.total_pot.get();
        let fee = (pot * self.platform_fee_bps.get()) / U256::from(10_000);
        let payout = pot - fee;

        self.accumulated_fees.set(self.accumulated_fees.get() + fee);
        self.claimed.setter(battle_id).setter(user).set(true);

        call::call(
            call::Call::new_in(self).value(payout),
            user,
            &[],
        )?;

        Ok(())
    }

    // View functions for reading data
    pub fn get_battle_count(&self) -> U256 {
        self.battle_count.get()
    }

    pub fn get_photo_count(&self) -> U256 {
        self.photo_count.get()
    }

    pub fn get_owner(&self) -> Address {
        self.owner.get()
    }

    pub fn get_platform_fee_bps(&self) -> U256 {
        self.platform_fee_bps.get()
    }
}