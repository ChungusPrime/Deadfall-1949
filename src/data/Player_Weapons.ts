export const PlayerWeapons: Record<string, WeaponDefinition> = {

    "pistol": {
        Name: "P14-f Repeater Pistol",
        Damage: 15,
        Range: 16 * 4,
        Cooldown: 2000,
        ShotsPerAttack: 1,
        Description: "A reliable sidearm, only effective at close range for self defense.",
        SoundKeys: ['Pistol_Shot_A_1', 'Pistol_Shot_A_2', 'Pistol_Shot_A_3', 'Pistol_Shot_A_4', 'Pistol_Shot_A_5'],
    },

    "revolver": {
        Name: "Kinsen Type Revolver",
        Damage: 25,
        Range: 16 * 4,
        Cooldown: 1500,
        ShotsPerAttack: 1,
        Description: "A powerful single-action revolver, capable of taking down enemies with a single shot.",
        SoundKeys: ['Pistol_Shot_B_1', 'Pistol_Shot_B_2', 'Pistol_Shot_B_3', 'Pistol_Shot_B_4', 'Pistol_Shot_B_5'],
    },

    "bolt_action_rifle": {
        Name: "Acar-Pattern Bolt-Action Rifle",
        Damage: 30,
        Range: 16 * 7,
        Cooldown: 2000,
        ShotsPerAttack: 1,
        Description: "A reliable bolt-action rifle, effective at long range but slow to fire.",
        SoundKeys: ['Rifle_Shot_A_1', 'Rifle_Shot_A_2', 'Rifle_Shot_A_3', 'Rifle_Shot_A_4', 'Rifle_Shot_A_5'],
    },

    "submachine_gun": {
        Name: "SMG-15 Submachine Gun",
        Damage: 5,
        Range: 16 * 4,
        Cooldown: 2000,
        ShotsPerAttack: 3,
        ShotDelay: 100,
        Description: "A compact and versatile submachine gun, effective at close to medium range.",
        SoundKeys: ['SMGShot1', 'SMGShot2', 'SMGShot3', 'SMGShot4', 'SMGShot5'],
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

    "grenade_launcher": {
        Name: "ML-1 Grenade Launcher",
        Damage: 50,
        Range: 16 * 6,
        Cooldown: 3000,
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
        Name: "Self-Loading Rifle",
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

    "anti_tank_cannon": {
        Name: "AT-1 Anti-Tank Cannon",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 6000,
        ShotsPerAttack: 1,
        Description: "A powerful anti-tank cannon, capable of dealing massive damage to armored vehicles, but slow to reload.",
    },

    "mortar": {
        Name: "88mm Mortar",
        Damage: 75,
        Range: 16 * 12,
        Cooldown: 5000,
        ShotsPerAttack: 1,
        DamageRadius: 32,
        Description: "A mortar capable of lobbing explosive shells over obstacles, effective against groups of enemies.",
    },

    "rocket_launcher": {
        Name: "R-1 Rocket Launcher",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 8000,
        ShotsPerAttack: 6,
        ShotDelay: 200,
        DamageRadius: 32,
        Description: "A heavy rocket launcher, capable of dealing massive damage to a wide area, but slow to reload.",
    },

    "heavy_machine_gun": {
        Name: "HMG-1 Heavy Machine Gun",
        Damage: 50,
        Range: 16 * 8,
        Cooldown: 1000,
        ShotsPerAttack: 5,
        ShotDelay: 100,
        Description: "A heavy machine gun, capable of sustained fire at long range, but slow to move and set up.",
    },

    "120mm_cannon": {
        Name: "120mm Field Cannon",
        Damage: 150,
        Range: 16 * 14,
        Cooldown: 10000,
        ShotsPerAttack: 1,
        DamageRadius: 48,
        Description: "A powerful field cannon, capable of dealing massive damage to a wide area, but slow to reload and set up.",
    },

    "20mm_autocannon": {
        Name: "20mm Autocannon",
        Damage: 75,
        Range: 16 * 10,
        Cooldown: 2000,
        ShotsPerAttack: 3,
        ShotDelay: 150,
        Description: "A rapid-firing autocannon, effective against lightly armored vehicles and infantry.",
    },

    "75mm_cannon": {
        Name: "75mm Field Cannon",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 8000,
        ShotsPerAttack: 1,
        DamageRadius: 32,
        Description: "A versatile field cannon, capable of dealing significant damage to both infantry and vehicles.",
    },

    "40mm_autocannon": {
        Name: "40mm Autocannon",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 3000,
        ShotsPerAttack: 3,
        ShotDelay: 200,
        Description: "A powerful autocannon, effective against lightly armored vehicles and infantry, with a moderate rate of fire.",
    },

};

export default PlayerWeapons;