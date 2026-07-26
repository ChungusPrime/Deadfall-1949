export const Research: Record<string, ResearchItem> = {

    // -- Command Squad Upgrades --
    "command_squad_unlock": {
        Name: "Command Squad Deployment",
        Description: "Your primary squad, the Command Squad is essential for leading your forces and coordinating operations. If your Command squad is killed, you will fail the mission.",
        Cost: 0,
        Tier: 1,
        PointValue: 0,
        RelatedSquad: "command_squad",
        TreePosition: { x: 0, y: 0 },
        Prerequisites: [],
    },

    "upgrade_command_communications_upgrade": {
        Name: "Command Squad Comms. Officer",
        Description: "Adds a Radio Operator to the Command Squad, allowing the Command Squad to use abilities when stationed in a Comms Relay.",
        Cost: 10000,
        Tier: 1,
        PointValue: 100,
        RelatedSquad: "command_squad",
        Prerequisites: ['command_squad_unlock'],
        TreePosition: { x: 0, y: 48 },
    },

    "upgrade_command_squad_capacity_1": {
        Name: "Command Squad Upgrade 1",
        Description: "Adds a Medic to the Command Squad, passively healing this squad over time.",
        Cost: 800,
        Tier: 1,
        PointValue: 50,
        RelatedSquad: "command_squad",
        Prerequisites: ['upgrade_command_communications_upgrade'],
        TreePosition: { x: -48, y: 48 },
    },

    // -- Pathfinder Squad Upgrades --
    "pathfinder_squad_unlock": {
        Name: "Pathfinder Squad Deployment",
        Description: "Allows the production and deployment of Pathfinder Squads, which are highly mobile and skilled in reconnaissance.",
        Cost: 0,
        Tier: 1,
        PointValue: 100,
        RelatedSquad: "pathfinder_squad",
        TreePosition: { x: 0, y: -48 },
        Prerequisites: ['command_squad_unlock'],
    },

    "upgrade_pathfinder_squad_capacity_1": {
        Name: "Pathfinder Squad Upgrade 1",
        Description: "Upgrades the Pathfinder Squad with an additional Pathfinder.",
        Cost: 800,
        Tier: 1,
        PointValue: 50,
        RelatedSquad: "pathfinder_squad",
        Prerequisites: ['pathfinder_squad_unlock'],
        TreePosition: { x: 48, y: -48 },
    },

    "pathfinder_forward_deployment": {
        Name: "Pathfinder Forward Deployment",
        Description: "Start each mission with a free Pathfinder Squad already deployed near your command bunker.",
        Cost: 1200,
        Tier: 1,
        PointValue: 75,
        RelatedSquad: "pathfinder_squad",
        Prerequisites: ['pathfinder_squad_unlock'],
        TreePosition: { x: -48, y: -48 },
    },

    // -- Combat Engineer Squad Upgrades --
    "engineer_squad_unlock": {
        Name: "Combat Engineer Squad Deployment",
        Description: "Allows the production and deployment of Combat Engineers, which are skilled in construction and repair.",
        Cost: 0,
        Tier: 1,
        PointValue: 100,
    },

    "upgrade_engineer_squad_capacity_1": {
        Name: "Engineer Squad Upgrade 1",
        Description: "Upgrades the Engineer Squad with an additional Engineer.",
        Cost: 800,
        Tier: 1,
        PointValue: 50,
    },

    // -- Rifle Section Upgrades --
    "rifle_section_unlock": {
        Name: "Rifle Section Deployment",
        Description: "Allows the production and deployment of Rifle Sections, which are versatile infantry units.",
        Cost: 0,
        Tier: 1,
        PointValue: 200,
    },

    "rifle_section_size_1": {
        Name: "Rifle Section Expansion I",
        Description: "Upgrades the Rifle Section with an additional Rifleman.",
        Cost: 1000,
        Tier: 1,
        PointValue: 50,
    },

    "rifle_section_weapon_skill_1": {
        Name: "Rifle Section Weapon Skill Upgrade I",
        Description: "Upgrades the Rifle Section with improved weapon skill.",
        Cost: 180,
        Tier: 1,
        PointValue: 50,
    },

    "rifle_section_vitality_1": {
        Name: "Rifle Section Vitality Upgrade I",
        Description: "Upgrades the Rifle Section with improved vitality.",
        Cost: 180,
        Tier: 1,
        PointValue: 50,
    },

    "rifle_section_speed_1": {
        Name: "Rifle Section Speed Upgrade I",
        Description: "Upgrades the Rifle Section with improved speed.",
        Cost: 180,
        Tier: 1,
        PointValue: 50,
    },

    "rifle_section_veterancy_1": {
        Name: "Rifle Section Veteran Upgrade I",
        Description: "Rifle Sections are created at veteran level 1, giving them improved stats.",
        Cost: 10000,
        Tier: 2,
        PointValue: 100,
    },

    // -- Scout Car Upgrades --
    "scout_car_unlock": {
        Name: "Scout Car Deployment",
        Description: "Allows the production and deployment of Scout Cars, which are fast and lightly armored vehicles.",
        Cost: 0,
        Tier: 1,
        PointValue: 300,
    },

    // -- Combat Engineer Squad Upgrades --
    "combat_engineer_squad_unlock": {
        Name: "Combat Engineer Squad Deployment",
        Description: "Allows the production and deployment of Combat Engineer Squads, which are specialized in combat engineering tasks.",
        Cost: 5000,
        Tier: 2,
        PointValue: 300,
    },

    // -- Unit Perks --
    "light_armour": {
        Name: "Light Armour",
        Description: "Equips all infantry units with light body armour, increasing their resistance to small arms fire.",
        Cost: 0,
        Tier: 1,
        PointValue: 100,
    },

    // -- Perimeter Artillery Upgrades --
    "perimeter_artillery_unlock": {
        Name: "Perimeter Artillery Deployment",
        Description: "Allows the use of the Perimeter Artillery ability, enabling you to call in off-map artillery strikes.",
        Cost: 0,
        Tier: 1,
        PointValue: 100,
    },

    "perimeter_artillery_capacity_1": {
        Name: "Perimeter Artillery Capacity I",
        Description: "Adds 3 additional shells to the Perimeter Artillery ability.",
        Cost: 1000,
        Tier: 1,
        PointValue: 100,
    },

    "perimeter_artillery_lethality_1": {
        Name: "Perimeter Artillery Lethality I",
        Description: "Increases the damage of the Perimeter Artillery ability.",
        Cost: 1000,
        Tier: 1,
        PointValue: 100,
    },

    // -- Conflagration Bomb Upgrades --
    "conflagration_bomb_unlock": {
        Name: "Conflagration Bomb Deployment",
        Description: "Allows the production and deployment of Conflagration Bombs, enabling you to deploy massive fire bombs.",
        Cost: 1000,
        Tier: 1,
        PointValue: 0,
    },

    "conflagration_bomb_duration_1": {
        Name: "Conflagration Bomb Duration I",
        Description: "Increases the duration of the fire left behind by the Conflagration Bomb ability.",
        Cost: 1000,
        Tier: 1,
        PointValue: 100,
    },

    // Buildings Upgrades
    "reinforce_position": {
        Name: "Reinforce Position",
        Description: "Adds additional defensive stats to the current building.",
        Cost: 0,
        Tier: 1,
        PointValue: 100,
    },

    "machinegun_nest": {
        Name: "Machinegun Nest",
        Description: "Adds a light machinegun nest to the current building, allowing it to fire at enemies while a friendly unit is inside.",
        Cost: 8000,
        Tier: 1,
        PointValue: 100,
    },

    "expansion": {
        Name: "Expansion",
        Description: "Allows an additional Squad to be stationed in the target building.",
        Cost: 8000,
        Tier: 1,
        PointValue: 100,
    }

};

