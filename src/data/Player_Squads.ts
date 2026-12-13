export const Player_Squads: Record<string, SquadDefinition> = {

    // Infantry Squads
    "command_squad": {
        Name: "Command Squad",
        Description: `The Command Squad is the backbone of your army, providing leadership and coordination to your forces. Losing your Command squad will result in losing the current mission. Protect them at all costs!`,
        BaseUnits: ['captain', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 12,
        ScavengingSkill: 5,
        BuildingSkill: 15,
        ProductionSkill: 20,
        VisionRange: 16 * 8,
    },

    "combat_engineer_squad": {
        Name: "Combat Engineer Squad",
        Description: `The Combat Engineer Squad is a versatile unit capable of both combat and construction. They are adept at upgrading buildings and producing resources, making them invaluable for maintaining and expanding your defences.`,
        BaseUnits: ['lead_engineer', 'engineer', 'engineer'],
        Type: "Infantry",
        MoveSpeed: 12,
        ScavengingSkill: 15,
        BuildingSkill: 50,
        ProductionSkill: 45,
        DeploymentTime: 1000 * 30,
        VisionRange: 16 * 8,
        ProductionCost: [
            { "Food": 50 },
            { "Manpower": 50},
            { "Materials": 50 }
        ]
    },

    "pathfinder_squad": {
        Name: "Pathfinder Squad",
        Description: `The Pathfinder Squad is a highly mobile unit designed for reconnaissance and scouting. They excel at scavenging resources and have a large vision range, allowing them to remain hidden while reporting enemy positions.`,
        BaseUnits: ['pathfinder_sergeant', 'pathfinder', 'pathfinder'],
        Type: "Infantry",
        MoveSpeed: 18,
        ScavengingSkill: 50,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 50,
        VisionRange: 16 * 12,
    },

    "rifle_squad": {
        Name: "Rifle Section",
        Description: `The Rifle Section is a standard infantry unit, providing a balance of firepower and mobility. They are effective in a variety of combat situations and can be deployed quickly to respond to threats.`,
        BaseUnits: ['sergeant', 'rifleman', 'rifleman', 'rifleman', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 10,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 75,
        VisionRange: 16 * 9,
    },

    "radio_squad": {
        Name: "Communications Squad",
        Description: `The Communications Squad is responsible for maintaining communication lines on the battlefield. When stationed in a Communications Array, they allow you to use support abilities.`,
        BaseUnits: ['radio_operator', 'rifleman', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 8,
        ScavengingSkill: 10,
        BuildingSkill: 15,
        ProductionSkill: 5,
        DeploymentTime: 1000 * 90,
        VisionRange: 16 * 7,
    },

    "commando_unit": {
        Name: "Commando Unit",
        Description: `The Commando Unit is a fast-moving infantry squad designed for striking enemy units hard and fast. They excel at scavenging and can quickly strike enemy positions before retreating to safety.`,
        BaseUnits: ['sergeant', 'shotgunner', 'assault', 'assault'],
        Type: "Infantry",
        MoveSpeed: 18,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 80,
        VisionRange: 16 * 8,
    },

    "sniper": {
        Name: "Sniper Team",
        Description: `The Sniper Team is a specialized unit designed for long-range engagements. They can eliminate high-value targets from a distance while remaining concealed.`,
        BaseUnits: ['sniper', 'spotter'],
        Type: "Infantry",
        MoveSpeed: 9,
        ScavengingSkill: 15,
        BuildingSkill: 15,
        ProductionSkill: 5,
        DeploymentTime: 1000 * 90,
        VisionRange: 16 * 14,
    },

    "machine_gunner": {
        Name: "Machine Gun Team",
        Description: `The Machine Gun Team provides suppressive fire to pin down enemy forces. They are effective at controlling the battlefield and supporting other infantry units.`,
        BaseUnits: ['machine_gun', 'gunner', 'loader', 'rifleman'],
        Type: "Infantry",
        MoveSpeed: 20,
        ScavengingSkill: 20,
        BuildingSkill: 10,
        ProductionSkill: 20,
        DeploymentTime: 1000 * 120,
        VisionRange: 16 * 10,
    },

    "anti_tank": {
        Name: "Anti-Armour Squad",
        Description: `The Anti-Armour Squad is equipped to deal with armored threats on the battlefield. They can effectively neutralize enemy vehicles and provide critical support to infantry units.`,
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
