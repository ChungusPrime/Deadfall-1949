export interface WeaponDefinition {
    Name: string;
    Damage: number;
    Range: number;
    RateOfFire: number;
    Accuracy: number;
    AmmoCapacity: number;
    ReloadTime: number;
}

export const Units: Record<string, WeaponDefinition> = {

    "pistol": {
        Name: "P14-f Repeater Pistol",
        Damage: 15,
        Range: 16 * 3,
        RateOfFire: 200,
        Accuracy: 60,
        AmmoCapacity: 7,
        ReloadTime: 1.5,
    },

    "revolver": {
        Name: "Kinsen Type Revolver",
        Damage: 25,
        Range: 16 * 4,
        RateOfFire: 100,
        Accuracy: 75,
        AmmoCapacity: 6,
        ReloadTime: 2,
    },

    "submachine_gun": {
        Name: "MP-15 Submachine Gun",
        Damage: 20,
        Range: 16 * 4,
        RateOfFire: 600,
        Accuracy: 70,
        AmmoCapacity: 30,
        ReloadTime: 2,
    },

    "bolt_action_rifle": {
        Name: "Acar-Pattern Bolt-Action Rifle",
        Damage: 30,
        Range: 16 * 8,
        RateOfFire: 50,
        Accuracy: 80,
        AmmoCapacity: 5,
        ReloadTime: 3,
    },

    "grenade_launcher": {
        Name: "M1917 Grenade Launcher",
        Damage: 50,
        Range: 16 * 6,
        RateOfFire: 30,
        Accuracy: 60,
        AmmoCapacity: 1,
        ReloadTime: 4,
    },

    "auto_gun": {
        Name: "MG-34",
        Damage: 25,
        Range: 16 * 6,
        RateOfFire: 800,
        Accuracy: 65,
        AmmoCapacity: 50,
        ReloadTime: 5,
    },

    "machine_gun": {
        Name: "M11-1 Water-Cooled LMG",
        Damage: 30,
        Range: 16 * 6,
        RateOfFire: 700,
        Accuracy: 60,
        AmmoCapacity: 50,
        ReloadTime: 5,
    },

    "trenchgun": {
        Name: "Trench Gun",
        Damage: 40,
        Range: 16 * 3,
        RateOfFire: 100,
        Accuracy: 50,
        AmmoCapacity: 5,
        ReloadTime: 3,
    },

    "howitzer": {
        Name: "M16 Field Barrage Gun",
        Damage: 100,
        Range: 16 * 12,
        RateOfFire: 10,
        Accuracy: 40,
        AmmoCapacity: 1,
        ReloadTime: 10,
    },

};
