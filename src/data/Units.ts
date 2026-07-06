export interface SquadDefinition {
    Name: string;
    BaseUnits: string[];
    MoveSpeed?: number;
}

export const Units: Record<string, SquadDefinition> = {

    "engineer": {
        Name: "Engineer Squad",
        BaseUnits: ['engineer', 'engineer', 'engineer', 'engineer'],
        MoveSpeed: 32,
    },

    "combat_engineer": {
        Name: "Combat Engineer Squad",
        BaseUnits: ['combat_engineer', 'combat_engineer', 'combat_engineer'],
    },

    "infantry": {
        Name: "Infantry Squad",
        BaseUnits: ['sergeant', 'rifleman', 'rifleman', 'rifleman', 'rifleman', 'rifleman'],
    },

    "shotgunner": {
        Name: "Shotgunner Squad",
        BaseUnits: ['sergeant', 'shotgunner', 'shotgunner', 'shotgunner'],
    },

    "flamer": {
        Name: "Flamer Squad",
        BaseUnits: ['sergeant', 'flamer', 'flamer'],
    },

    "sterilser": {
        Name: "Sterilser Squad",
        BaseUnits: ['sergeant', 'sterilser', 'sterilser'],
    },

    "sniper": {
        Name: "Sniper Squad",
        BaseUnits: ['spotter', 'sniper'],
    },

    "medic": {
        Name: "Medic Squad",
        BaseUnits: ['medic', 'rifleman', 'rifleman', 'rifleman'],
    },

    "assault": {
        Name: "Assault Squad",
        BaseUnits: ['sergeant', 'assault', 'assault', 'assault'],
    },

    "machine_gunner": {
        Name: "Machine Gunner Squad",
        BaseUnits: ['machine_gunner', 'loader', 'rifleman'],
    },

    "artillery": {
        Name: "Artillery Squad",
        BaseUnits: ['howitzer', 'spotter', 'loader', 'rifleman'],
    },

    "anti_tank": {
        Name: "Anti-Tank Squad",
        BaseUnits: ['sergeant', 'anti_tank', 'anti_tank', 'rifleman'],
    },

    "mortar": {
        Name: "Mortar Squad",
        BaseUnits: ['mortar', 'loader', 'spotter', 'rifleman'],
    },

    "commander": {
        Name: "Command Squad",
        BaseUnits: ['captain', 'sergeant', 'radio_operator', 'veteran_rifleman', 'veteran_rifleman'],
    },

    "field_battery": {
        Name: "Field Battery",
        BaseUnits: ['field_gun', 'spotter', 'loader', 'rifleman'],
    },

    "heavy_weapons": {
        Name: "Heavy Weapons Team",
        BaseUnits: ['heavy_machine_gun', 'loader', 'rifleman'],
    },

    "land_raider": {
        Name: "Land Raider",
        BaseUnits: ['land_raider'],
    },

    "scout_car": {
        Name: "Scout Car",
        BaseUnits: ['scout_car'],
    },

    "light_tank": {
        Name: "Light Tank",
        BaseUnits: ['light_tank'],
    },

    "assault_tank": {
        Name: "Assault Tank",
        BaseUnits: ['assault_tank'],
    },
};
