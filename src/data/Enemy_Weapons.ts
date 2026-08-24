const Enemy_Weapons: Record<string, WeaponDefinition> = {

    "zombie_claw": {
        Name: "Zombie Claw",
        Damage: 10,
        Range: 16,
        Cooldown: 2000,
        ShotsPerAttack: 1,
        Description: "A zombie's claw, capable of tearing through flesh with ease.",
        SoundKeys: ["Zombie_Claw_Attack_1", "Zombie_Claw_Attack_2"]
    },

};

export default Enemy_Weapons;