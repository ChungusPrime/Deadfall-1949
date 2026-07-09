export const PlayerWeapons: Record<string, WeaponDefinition> = {

    "pistol": {
        Name: "P14-f Repeater Pistol",
        Damage: 15,
        Range: 16 * 3,
        Cooldown: 1100,
        ShotsPerAttack: 1,
        Description: "A reliable sidearm, only effective at close range for self defense.",
    },

    "revolver": {
        Name: "Kinsen Type Revolver",
        Damage: 25,
        Range: 16 * 4,
        Cooldown: 1500,
        ShotsPerAttack: 1,
        Description: "A powerful single-action revolver, capable of taking down enemies with a single shot.",
    },

    "submachine_gun": {
        Name: "SMG-15 Submachine Gun",
        Damage: 20,
        Range: 16 * 4,
        Cooldown: 2000,
        ShotsPerAttack: 4,
        ShotDelay: 100,
        Description: "A compact and versatile submachine gun, effective at close to medium range.",
    },

    "heavy_submachine_gun": {
        Name: "Blackmill Pattern Submachine Gun",
        Damage: 35,
        Range: 16 * 4,
        Cooldown: 2000,
        ShotsPerAttack: 3,
        ShotDelay: 200,
        Description: "A heavy submachine gun with increased damage, but slower rate of fire.",
    },

    "bolt_action_rifle": {
        Name: "Acar-Pattern Bolt-Action Rifle",
        Damage: 30,
        Range: 16 * 8,
        Cooldown: 2500,
        ShotsPerAttack: 1,
        Description: "A reliable bolt-action rifle, effective at long range but slow to fire.",
    },

    "grenade_launcher": {
        Name: "ML-1 Grenade Launcher",
        Damage: 50,
        Range: 16 * 6,
        Cooldown: 30,
        ShotsPerAttack: 1,
        DamageRadius: 16,
        Description: "A grenade launcher capable of dealing area damage, effective against small groups of enemies.",
    },

    "auto_gun": {
        Name: "AR-1 Automatic Rifle",
        Damage: 25,
        Range: 16 * 6,
        Cooldown: 800,
        ShotsPerAttack: 3,
        ShotDelay: 150,
        Description: "A versatile automatic rifle, effective at medium range.",
    },

    "semi_automatic_rifle": {
        Name: "Brotters Self-Loading Rifle",
        Damage: 25,
        Range: 16 * 6,
        Cooldown: 800,
        ShotsPerAttack: 3,
        ShotDelay: 150,
        Description: "A semi-automatic rifle, effective at medium range with a moderate rate of fire.",
    },

    "machine_gun": {
        Name: "M11-1 Water-Cooled LMG",
        Damage: 30,
        Range: 16 * 6,
        Cooldown: 700,
        ShotsPerAttack: 5,
        ShotDelay: 125,
        Description: "A water-cooled light machine gun, capable of sustained fire at medium range.",

    },

    "trenchgun": {
        Name: "Trench Gun",
        Damage: 25,
        Range: 24,
        Cooldown: 900,
        ShotsPerAttack: 1,
        Description: "A pump-action shotgun, devastating at close range but ineffective at longer distances.",
    },

    "barrage_gun": {
        Name: "Retributor Barrage Gun",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 8000,
        ShotsPerAttack: 6,
        ShotDelay: 200,
        DamageRadius: 16,
        Description: "A heavy field gun, capable of dealing massive damage to a wide area, but slow to reload.",
    },

    "howitzer": {
        Name: "K4-m 120mm Howitzer",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 8000,
        ShotsPerAttack: 1,
        DamageRadius: 64,
        Description: "A powerful howitzer, capable of dealing massive damage to a wide area, but slow to reload.",
    },

};

export default PlayerWeapons;