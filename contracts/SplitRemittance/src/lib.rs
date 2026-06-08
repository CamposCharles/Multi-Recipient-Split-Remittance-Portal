#![no_std]

use soroban_sdk::{contract, contractevent, contractimpl, contracttype, Address, BytesN, Env, String};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SplitRemittancePlan {
    pub sender: Address,
    pub group_name: String,
    pub asset_type: String,
    pub creation_date: String,
    pub compliance_hash: BytesN<32>,
    pub purpose_hash: BytesN<32>,
    pub split_tier: String,
    pub expiry_date: String,
    pub status: u32,
    pub issued_ledger: u32,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    Plan(BytesN<32>),
    Compliance(BytesN<32>),
    Nullifier(BytesN<32>),
}

#[contractevent(topics = ["split_remittance_executed"])]
pub struct SplitRemittanceExecutedEvent {
    pub plan_id: BytesN<32>,
    pub sender: Address,
    pub purpose_hash: BytesN<32>,
}

#[contractevent(topics = ["template_revoked"])]
pub struct TemplateRevokedEvent {
    pub plan_id: BytesN<32>,
    pub admin: Address,
}

#[contract]
pub struct SplitRemittance;

#[contractimpl]
impl SplitRemittance {
    pub fn __constructor(env: Env, admin: Address) {
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    pub fn split_remittance(
        env: Env,
        sender: Address,
        plan_id: BytesN<32>,
        group_name: String,
        asset_type: String,
        creation_date: String,
        compliance_hash: BytesN<32>,
        purpose_hash: BytesN<32>,
        split_tier: String,
        expiry_date: String,
    ) -> SplitRemittancePlan {
        sender.require_auth();
        let plan = SplitRemittancePlan {
            sender: sender.clone(),
            group_name,
            asset_type,
            creation_date,
            compliance_hash: compliance_hash.clone(),
            purpose_hash: purpose_hash.clone(),
            split_tier,
            expiry_date,
            status: 1,
            issued_ledger: env.ledger().sequence(),
        };
        env.storage().persistent().set(&DataKey::Plan(plan_id.clone()), &plan);
        env.storage().persistent().set(&DataKey::Compliance(compliance_hash), &true);
        SplitRemittanceExecutedEvent { plan_id, sender, purpose_hash }.publish(&env);
        plan
    }

    pub fn get_split_template(env: Env, plan_id: BytesN<32>) -> Option<SplitRemittancePlan> {
        env.storage().persistent().get(&DataKey::Plan(plan_id))
    }

    pub fn verify_compliance_signature(env: Env, compliance_hash: BytesN<32>) -> bool {
        env.storage().persistent().has(&DataKey::Compliance(compliance_hash))
    }

    pub fn revoke_template(env: Env, admin: Address, plan_id: BytesN<32>) -> SplitRemittancePlan {
        admin.require_auth();
        let mut plan: SplitRemittancePlan = env.storage().persistent().get(&DataKey::Plan(plan_id.clone())).unwrap();
        plan.status = 2; // Suspended/Revoked status
        env.storage().persistent().set(&DataKey::Plan(plan_id.clone()), &plan);
        TemplateRevokedEvent { plan_id, admin }.publish(&env);
        plan
    }

    pub fn register_zk_compliance(env: Env, subject: Address, nullifier: BytesN<32>) {
        subject.require_auth();
        if env.storage().persistent().has(&DataKey::Nullifier(nullifier.clone())) {
            panic!("nullifier already used")
        }
        env.storage().persistent().set(&DataKey::Nullifier(nullifier), &true);
    }
}
