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
        Cooldown: 2500,
        ShotsPerAttack: 3,
        ShotDelay: 200,
        Description: "A heavy submachine gun with increased damage, but slower rate of fire.",
        SoundKeys: ['SMGShot1', 'SMGShot2', 'SMGShot3', 'SMGShot4', 'SMGShot5'],
    },

    "grenade_launcher": {
        Name: "ML-1 Grenade Launcher",
        Damage: 30,
        Range: 16 * 6,
        Cooldown: 6000,
        ShotsPerAttack: 1,
        DamageRadius: 16,
        Description: "A grenade launcher capable of dealing area damage, effective against small groups of enemies.",
        SoundKeys: ['Grenade_Launcher_Shot_1', 'Grenade_Launcher_Shot_2', 'Grenade_Launcher_Shot_3', 'Grenade_Launcher_Shot_4', 'Grenade_Launcher_Shot_5'],
    },

    "semi_automatic_rifle": {
        Name: "Self-Loading Rifle",
        Damage: 20,
        Range: 16 * 6,
        Cooldown: 800,
        ShotsPerAttack: 2,
        ShotDelay: 200,
        Description: "A semi-automatic rifle, effective at medium range with a moderate rate of fire.",
        SoundKeys: ['Rifle_Shot_A_1', 'Rifle_Shot_A_2', 'Rifle_Shot_A_3', 'Rifle_Shot_A_4', 'Rifle_Shot_A_5'],
    },

    "sniper_rifle": {
        Name: "LRR-1 Suppressed Rifle",
        Damage: 75,
        Range: 16 * 12,
        Cooldown: 3000,
        ShotsPerAttack: 1,
        Description: "A high-powered sniper rifle, capable of taking out enemies at long range with a single shot.",
        SoundKeys: ['Sniper_Shot_1', 'Sniper_Shot_2', 'Sniper_Shot_3', 'Sniper_Shot_4', 'Sniper_Shot_5'],
    },

    "trenchgun": {
        Name: "Trench Gun",
        Damage: 25,
        Range: 24,
        Cooldown: 900,
        ShotsPerAttack: 1,
        Description: "A pump-action shotgun, devastating at close range but ineffective at longer distances.",
        SoundKeys: ['Shotgun_Shot_1', 'Shotgun_Shot_2', 'Shotgun_Shot_3', 'Shotgun_Shot_4', 'Shotgun_Shot_5'],
    },

    "anti_tank_cannon": {
        Name: "AT-1 Anti-Tank Cannon",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 6000,
        ShotsPerAttack: 1,
        Description: "A powerful anti-tank cannon, capable of dealing massive damage to armored vehicles, but slow to reload.",
        SoundKeys: ['Cannon_Shot_1', 'Cannon_Shot_2', 'Cannon_Shot_3', 'Cannon_Shot_4', 'Cannon_Shot_5'],
    },

    "mortar": {
        Name: "88mm Mortar",
        Damage: 75,
        Range: 16 * 12,
        Cooldown: 5000,
        ShotsPerAttack: 1,
        DamageRadius: 32,
        Description: "A mortar capable of lobbing explosive shells over obstacles, effective against groups of enemies.",
        SoundKeys: ['Mortar_Shot_1', 'Mortar_Shot_2', 'Mortar_Shot_3', 'Mortar_Shot_4', 'Mortar_Shot_5'],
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
        SoundKeys: ['Rocket_Launcher_Shot_1', 'Rocket_Launcher_Shot_2', 'Rocket_Launcher_Shot_3', 'Rocket_Launcher_Shot_4', 'Rocket_Launcher_Shot_5'],
    },

    "machine_gun": {
        Name: "M11-1 Water-Cooled LMG",
        Damage: 15,
        Range: 16 * 6,
        Cooldown: 700,
        ShotsPerAttack: 5,
        ShotDelay: 100,
        Description: "A water-cooled light machine gun, capable of sustained fire at medium range.",
        SoundKeys: ['LMG_Shot_1', 'LMG_Shot_2', 'LMG_Shot_3', 'LMG_Shot_4', 'LMG_Shot_5'],
    },

    "heavy_machine_gun": {
        Name: "HMG-1 Heavy Machine Gun",
        Damage: 25,
        Range: 16 * 8,
        Cooldown: 1250,
        ShotsPerAttack: 5,
        ShotDelay: 150,
        Description: "A heavy machine gun, capable of sustained fire at long range, but slow to move and set up.",
        SoundKeys: ['HMG_Shot_1', 'HMG_Shot_2', 'HMG_Shot_3', 'HMG_Shot_4', 'HMG_Shot_5'],
    },

    "120mm_cannon": {
        Name: "120mm Field Cannon",
        Damage: 150,
        Range: 16 * 14,
        Cooldown: 10000,
        ShotsPerAttack: 1,
        DamageRadius: 48,
        Description: "A powerful field cannon, capable of dealing massive damage to a wide area, but slow to reload and set up.",
        SoundKeys: ['Cannon_Shot_1', 'Cannon_Shot_2', 'Cannon_Shot_3', 'Cannon_Shot_4', 'Cannon_Shot_5'],
    },

    "20mm_autocannon": {
        Name: "20mm Autocannon",
        Damage: 75,
        Range: 16 * 10,
        Cooldown: 2000,
        ShotsPerAttack: 3,
        ShotDelay: 100,
        Description: "A rapid-firing autocannon, effective against lightly armored vehicles and infantry.",
        SoundKeys: ['Autocannon_Shot_1', 'Autocannon_Shot_2', 'Autocannon_Shot_3', 'Autocannon_Shot_4', 'Autocannon_Shot_5'],
    },

    "75mm_cannon": {
        Name: "75mm Field Cannon",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 8000,
        ShotsPerAttack: 1,
        DamageRadius: 32,
        Description: "A versatile field cannon, capable of dealing significant damage to both infantry and vehicles.",
        SoundKeys: ['Cannon_Shot_1', 'Cannon_Shot_2', 'Cannon_Shot_3', 'Cannon_Shot_4', 'Cannon_Shot_5'],
    },

    "40mm_autocannon": {
        Name: "40mm Autocannon",
        Damage: 100,
        Range: 16 * 12,
        Cooldown: 3000,
        ShotsPerAttack: 3,
        ShotDelay: 200,
        Description: "A powerful autocannon, effective against lightly armored vehicles and infantry, with a moderate rate of fire.",
        SoundKeys: ['Autocannon_Shot_1', 'Autocannon_Shot_2', 'Autocannon_Shot_3', 'Autocannon_Shot_4', 'Autocannon_Shot_5'],
    },

};

export default PlayerWeapons;