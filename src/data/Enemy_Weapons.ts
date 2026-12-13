const Enemy_Weapons: Record<string, WeaponDefinition> = {

    "zombie_claw": {
        Name: "Zombie Claw",
        Damage: 10,
        Range: 6,
        Cooldown: 2000,
        ShotsPerAttack: 1,
        Description: "A zombie's claw, capable of tearing through flesh with ease.",
        ProjectileSpriteKey: "melee",
        SoundKeys: ["Zombie_Attack_1", "Zombie_Attack_2", "Zombie_Attack_3", "Zombie_Attack_4", "Zombie_Attack_5", "Zombie_Attack_6"]
    },
    "acid_spit": {
        Name: "Acid Spit",
        Damage: 8,
        Range: 32,
        Cooldown: 2500,
        ShotsPerAttack: 1,
        Description: "Corrosive spit from the Blight Fiend, capable of melting flesh and armor.",
        ProjectileSpriteKey: "acid",
        SoundKeys: ["Acid_Spit_1", "Acid_Spit_2", "Acid_Spit_3", "Acid_Spit_4", "Acid_Spit_5", "Acid_Spit_6", "Acid_Spit_7"]
    }
};

export default Enemy_Weapons;