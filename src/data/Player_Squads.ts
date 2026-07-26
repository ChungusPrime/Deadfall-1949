export const Player_Squads: Record<string, SquadDefinition> = {

    // Infantry Squads
    "command_squad": {
        Name: "Command Squad",
        BaseUnits: ['captain', 'veteran_rifleman', 'veteran_rifleman'],
        Type: "Infantry",
        MoveSpeed: 8,
        ScavengingSkill: 5,
        BuildingSkill: 15,
        ProductionSkill: 20,
    },

    "combat_engineer_squad": {
        Name: "Combat Engineer Squad",
        BaseUnits: ['lead_engineer', 'engineer', 'engineer', 'engineer'],
        Type: "Infantry",
        MoveSpeed: 8,
        ScavengingSkill: 15,
        BuildingSkill: 50,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 60,
    },

    "pathfinder_squad": {
        Name: "Pathfinder Squad",
        BaseUnits: ['pathfinder_sergeant', 'pathfinder', 'pathfinder'],
        Type: "Infantry",
        MoveSpeed: 12,
        ScavengingSkill: 50,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 50,
    },

    "rifle_squad": {
        Name: "Rifle Section",
        BaseUnits: ['sergeant', 'rifleman', 'rifleman', 'rifleman', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 10,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 75,
    },

    "radio_squad": {
        Name: "Communications Squad",
        BaseUnits: ['radio_operator', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 8,
        ScavengingSkill: 10,
        BuildingSkill: 15,
        ProductionSkill: 5,
        DeploymentTime: 1000 * 90,
    },

    "raider_unit": {
        Name: "Raider Unit",
        BaseUnits: ['sergeant', 'shotgunner', 'assault', 'assault'],
        Type: "Infantry",
        MoveSpeed: 14,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 80,
    },

    "flamer": {
        Name: "Sterilisation Squad",
        BaseUnits: ['flamer', 'flamer', 'flamer'],
        Type: "Infantry",
        MoveSpeed: 14,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 80,
    },

    "sniper": {
        Name: "Sniper Team",
        BaseUnits: ['sniper', 'spotter'],
        Type: "Infantry",
        MoveSpeed: 9,
        ScavengingSkill: 15,
        BuildingSkill: 15,
        ProductionSkill: 5,
        DeploymentTime: 1000 * 90,
    },

    "medic": {
        Name: "Medical Aid Team",
        BaseUnits: ['medic', 'medic', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 30,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 80,
    },

    "machine_gunner": {
        Name: "Machine Gun Team",
        BaseUnits: ['machine_gun', 'gunner', 'loader', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 20,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 120,
    },

    "anti_tank": {
        Name: "Anti-Tank Squad",
        BaseUnits: ['sergeant', 'anti_tank', 'anti_tank', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 25,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 120,
    },

    // Artillery
    "artillery": {
        Name: "95mm Heavy Anti-Tank Team",
        BaseUnits: ['at_cannon_gunner', 'spotter', 'loader'],
        Type: "Artillery",
        MoveSpeed: 10,
        DeploymentTime: 1000 * 150,
    },

    "mortar_team": {
        Name: "88mm Mortar Team",
        BaseUnits: ['mortar_gunner', 'spotter', 'loader'],
        Type: "Artillery",
        MoveSpeed: 10,
        DeploymentTime: 1000 * 140,
    },

    "rocket_battery": {
        Name: "120mm Rocket Battery",
        BaseUnits: ['rocket_launcher_gunner', 'spotter', 'loader'],
        Type: "Artillery",
        MoveSpeed: 10,
        DeploymentTime: 1000 * 135,
    },

    "heavy_machinegun_team": {
        Name: "12.7mm Heavy Machine Gun Team",
        BaseUnits: ['heavy_machine_gun_gunner', 'gunner', 'spotter', 'loader'],
        Type: "Artillery",
        MoveSpeed: 10,
        DeploymentTime: 1000 * 135,
    },

    // Vehicle Squads
    "land_raider": {
        Name: "Land Raider",
        BaseUnits: ['land_raider'],
        Type: "Vehicle",
        MoveSpeed: 15,
        DeploymentTime: 1000 * 360,
    },

    "scout_car": {
        Name: "Scout Car",
        BaseUnits: ['scout_car'],
        Type: "Vehicle",
        MoveSpeed: 25,
        DeploymentTime: 1000 * 200,
    },

    "light_tank": {
        Name: "Light Tank",
        BaseUnits: ['light_tank'],
        Type: "Vehicle",
        MoveSpeed: 20,
        DeploymentTime: 1000 * 250,
    },

    "assault_tank": {
        Name: "Assault Tank",
        BaseUnits: ['assault_tank'],
        Type: "Vehicle",
        MoveSpeed: 15,
        DeploymentTime: 1000 * 300,
    },
};

export default Player_Squads;
