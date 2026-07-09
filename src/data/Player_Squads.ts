export const Player_Squads: Record<string, SquadDefinition> = {

    "command_squad": {
        Name: "Command Squad",
        BaseUnits: ['captain', 'sergeant', 'radio_operator', 'veteran_rifleman', 'veteran_rifleman'],
        Type: "Infantry",
        MoveSpeed: 20,
        ScavengingSkill: 15,
        BuildingSkill: 10
    },

    "engineer_squad": {
        Name: "Engineer Squad",
        BaseUnits: ['engineer', 'engineer', 'engineer', 'engineer'],
        Type: "Infantry",
        MoveSpeed: 20,
        ScavengingSkill: 15,
        BuildingSkill: 50
    },

    "pathfinder_squad": {
        Name: "Pathfinder Squad",
        BaseUnits: ['pathfinder_sergeant', 'pathfinder', 'pathfinder'],
        Type: "Infantry",
        MoveSpeed: 30,
        ScavengingSkill: 50,
        BuildingSkill: 10
    },

    "combat_engineer": {
        Name: "Combat Engineer Squad",
        BaseUnits: ['combat_engineer', 'combat_engineer', 'combat_engineer'],
        Type: "Infantry",
        MoveSpeed: 25,
    },

    "rifle_squad": {
        Name: "Rifle Section",
        BaseUnits: ['sergeant', 'rifleman', 'rifleman', 'rifleman', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 25,
    },

    "shotgunner": {
        Name: "Shotgunner Squad",
        BaseUnits: ['sergeant', 'shotgunner', 'shotgunner', 'shotgunner'],
        Type: "Infantry",
        MoveSpeed: 35,
    },

    "flamer": {
        Name: "Flamer Squad",
        BaseUnits: ['sergeant', 'flamer', 'flamer'],
        Type: "Infantry",
        MoveSpeed: 20,
    },

    "sterilser": {
        Name: "Sterilser Squad",
        BaseUnits: ['sergeant', 'sterilser', 'sterilser'],
        Type: "Infantry",
        MoveSpeed: 20,
    },

    "sniper": {
        Name: "Sniper Squad",
        BaseUnits: ['spotter', 'sniper'],
        Type: "Infantry",
        MoveSpeed: 15,
    },

    "medic": {
        Name: "Fast Aid Team",
        BaseUnits: ['medic', 'medic', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 30,
    },

    "assault": {
        Name: "Assault Squad",
        BaseUnits: ['sergeant', 'assault', 'assault', 'assault'],
        Type: "Infantry",
        MoveSpeed: 30,
    },

    "machine_gunner": {
        Name: "Machine Gunner Squad",
        BaseUnits: ['machine_gun', 'gunner', 'loader', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 20,
    },

    "artillery": {
        Name: "Artillery Squad",
        BaseUnits: ['field_gun', 'spotter', 'loader', 'rifleman'],
        Type: "Artillery",
        MoveSpeed: 10,
    },

    "anti_tank": {
        Name: "Anti-Tank Squad",
        BaseUnits: ['sergeant', 'anti_tank', 'anti_tank', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 25,
    },

    "mortar": {
        Name: "Mortar Squad",
        BaseUnits: ['mortar', 'loader', 'spotter', 'rifleman'],
        Type: "Artillery",
        MoveSpeed: 10,
    },

    "field_battery": {
        Name: "Field Battery",
        BaseUnits: ['field_gun', 'spotter', 'loader', 'rifleman'],
        Type: "Artillery",
        MoveSpeed: 10,
    },

    "heavy_weapons": {
        Name: "Heavy Weapons Team",
        BaseUnits: ['heavy_machine_gun', 'gunner', 'loader', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 20,
    },

    "land_raider": {
        Name: "Land Raider",
        BaseUnits: ['land_raider'],
        Type: "Vehicle",
        MoveSpeed: 15,
    },

    "scout_car": {
        Name: "Scout Car",
        BaseUnits: ['scout_car'],
        Type: "Vehicle",
        MoveSpeed: 25,
    },

    "light_tank": {
        Name: "Light Tank",
        BaseUnits: ['light_tank'],
        Type: "Vehicle",
        MoveSpeed: 20,
    },

    "assault_tank": {
        Name: "Assault Tank",
        BaseUnits: ['assault_tank'],
        Type: "Vehicle",
        MoveSpeed: 15,
    },
};

export default Player_Squads;
