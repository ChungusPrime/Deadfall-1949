export interface ResearchItem {
    Name: string;
    Description: string;
    Cost: number;
    Tier: number;
}

export const Research: Record<string, ResearchItem> = {

    // -- Pathfinder Squad Upgrades --
    "pathfinder_squad_unlock": {
        Name: "Pathfinder Squad Unlock",
        Description: "Unlocks the Pathfinder Squad, allowing you to build and deploy them.",
        Cost: 0,
        Tier: 1,
    },

    // -- Engineer Squad Upgrades --
    "engineer_squad_unlock": {
        Name: "Engineer Squad Unlock",
        Description: "Unlocks the Engineer Squad, allowing you to build and deploy them.",
        Cost: 0,
        Tier: 1,
    },

    "upgrade_engineer_squad_capacity_1": {
        Name: "Engineer Squad Upgrade 1",
        Description: "Upgrades the Engineer Squad with an additional Engineer.",
        Cost: 80,
        Tier: 1,
    },

    // -- Rifle Section Upgrades --
    "rifle_section_unlock": {
        Name: "Rifle Section Unlock",
        Description: "Unlocks the Rifle Section, allowing you to build and deploy them.",
        Cost: 0,
        Tier: 1,
    },

    "rifle_section_size_1": {
        Name: "Rifle Section Expansion I",
        Description: "Upgrades the Rifle Section with an additional Rifleman.",
        Cost: 1000,
        Tier: 1,
    },

    "rifle_section_weapon_skill_1": {
        Name: "Rifle Section Weapon Skill Upgrade I",
        Description: "Upgrades the Rifle Section with improved weapon skill.",
        Cost: 180,
        Tier: 1,
    },

    "rifle_section_vitality_1": {
        Name: "Rifle Section Vitality Upgrade I",
        Description: "Upgrades the Rifle Section with improved vitality.",
        Cost: 180,
        Tier: 1,
    },

    "rifle_section_speed_1": {
        Name: "Rifle Section Speed Upgrade I",
        Description: "Upgrades the Rifle Section with improved speed.",
        Cost: 180,
        Tier: 1,
    },

    "rifle_section_veterancy_1": {
        Name: "Rifle Section Veteran Upgrade I",
        Description: "Rifle Sections are created at veteran level 1, giving them improved stats.",
        Cost: 10000,
        Tier: 2,
    },

    // -- Scout Car Upgrades --
    "scout_car_unlock": {
        Name: "Scout Car Unlock",
        Description: "Unlocks the Scout Car, allowing you to build and deploy them.",
        Cost: 0,
        Tier: 1,
    },

    // -- Combat Engineer Squad Upgrades --
    "combat_engineer_squad_unlock": {
        Name: "Combat Engineer Squad Unlock",
        Description: "Unlocks the Combat Engineer Squad, allowing you to build and deploy them.",
        Cost: 5000,
        Tier: 2,
    },

    // -- Unit Perks --
    "light_armour": {
        Name: "Light Armour",
        Description: "Equips all infantry units with light armour, increasing their durability.",
        Cost: 0,
        Tier: 1,
    },

    // -- Perimeter Artillery Upgrades --
    "perimeter_artillery_unlock": {
        Name: "Perimeter Artillery Unlock",
        Description: "Unlocks the Perimeter Artillery ability, allowing you to call in artillery strikes.",
        Cost: 1000,
        Tier: 1,
    },

    "perimeter_artillery_capacity_1": {
        Name: "Perimeter Artillery Capacity I",
        Description: "Adds 3 additional shells to the Perimeter Artillery ability.",
        Cost: 1000,
        Tier: 1,
    },

    "perimeter_artillery_lethality_1": {
        Name: "Perimeter Artillery Lethality I",
        Description: "Increases the damage of the Perimeter Artillery ability.",
        Cost: 1000,
        Tier: 1,
    },

    // -- Conflagration Bomb Upgrades --
    "conflagration_bomb_unlock": {
        Name: "Conflagration Bomb Unlock",
        Description: "Unlocks the Conflagration Bomb ability, allowing you to deploy massive fire bombs.",
        Cost: 1000,
        Tier: 1,
    },

    "conflagration_bomb_duration_1": {
        Name: "Conflagration Bomb Duration I",
        Description: "Increases the duration of the fire left behind by the Conflagration Bomb ability.",
        Cost: 1000,
        Tier: 1,
    },

};

