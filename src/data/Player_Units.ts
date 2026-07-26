export const Player_Units: Record<string, UnitDefinition> = {

    "captain": {
        Name: "Captain",
        Health: 150,
        Weapon: ["revolver"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 50,
    },

    "lead_engineer": {
        Name: "Lead Engineer",
        Health: 60,
        Weapon: ["submachine_gun"],
        Melee_Resistance: 5,
        Ranged_Resistance: 5,
        Explosive_Resistance: 20,
        Weapon_Skill: 20,
    },

    "engineer": {
        Name: "Engineer",
        Health: 60,
        Weapon: ["pistol"],
        Melee_Resistance: 5,
        Ranged_Resistance: 5,
        Explosive_Resistance: 20,
        Weapon_Skill: 20,
    },

    "pathfinder": {
        Name: "Pathfinder",
        Health: 80,
        Weapon: ["bolt_action_rifle"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 30,
    },

    "pathfinder_sergeant": {
        Name: "Pathfinder Sergeant",
        Health: 100,
        Weapon: ["submachine_gun"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 40,
    },

    "combat_engineer": {
        Name: "Combat Engineer",
        Health: 120,
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon: ["submachine_gun"],
        Weapon_Skill: 30,
    },

    "rifleman": {
        Name: "Rifleman",
        Health: 100,
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon: ["bolt_action_rifle"],
        Weapon_Skill: 40,
    },

    "veteran_rifleman": {
        Name: "Veteran Rifleman",
        Health: 120,
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon: ["semi_automatic_rifle"],
        Weapon_Skill: 60,
    },

    "sergeant": {
        Name: "Sergeant",
        Health: 120,
        Weapon: ["auto_gun"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 50,
    },

    "raider": {
        Name: "Raider",
        Health: 100,
        Weapon: ["trenchgun"],
        Melee_Resistance: 25,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 30,
    },

    "flamer": {
        Name: "Flamer",
        Health: 100,
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon: ["flame_thrower"],
        Weapon_Skill: 30,
    },

    "sterilser": {
        Name: "Sterilser",
        Health: 100,
        Weapon: ["chemical_thrower"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 30,
    },

    "radio_operator": {
        Name: "Radio Operator",
        Health: 100,
        Weapon: ["bolt_action_rifle"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 10,
    },

    "sniper": {
        Name: "Sniper",
        Health: 80,
        Weapon: ["sniper_rifle"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 80,
    },

    "spotter": {
        Name: "Spotter",
        Health: 80,
        Weapon: ["submachine_gun"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 25,
    },

    "medic": {
        Name: "Medic",
        Health: 100,
        Weapon: ["pistol"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 10,
    },

    "assault": {
        Name: "Assault",
        Health: 100,
        Weapon: ["submachine_gun"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 30,
    },

    "machine_gunner": {
        Name: "Machine Gunner",
        Health: 120,
        Weapon: ["machine_gun"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 30,
    },

    "howitzer": {
        Name: "Howitzer",
        Health: 200,
        Weapon: ["howitzer"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 20,
    },

    "loader": {
        Name: "Loader",
        Health: 100,
        Weapon: ["pistol"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 10,
    },

    "gunner": {
        Name: "Gunner",
        Health: 100,
        Weapon: ["pistol"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 10,
    },

    "anti_tank": {
        Name: "Anti-Tank",
        Health: 100,
        Weapon: ["anti_tank_rifle"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 30,
    },

    "commander": {
        Name: "Commander",
        Health: 150,
        Weapon: ["pistol"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 50,
    },

    "at_cannon_gunner": {
        Name: "Gunner (AT Cannon)",
        Health: 200,
        Weapon: ["anti_tank_cannon"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 20,
    },

    "mortar_gunner": {
        Name: "Gunner (Mortar)",
        Health: 200,
        Weapon: ["mortar"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 20,
    },

    "rocket_launcher_gunner": {
        Name: "Gunner (Rocket Launcher)",
        Health: 200,
        Weapon: ["rocket_launcher"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 20,
    },

    "heavy_machine_gun_gunner": {
        Name: "Gunner (Heavy Machine Gun)",
        Health: 200,
        Weapon: ["heavy_machine_gun"],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 20,
    },

    "land_raider": {
        Name: "Land Raider",
        Health: 300,
        Weapon: ["120mm_cannon", "machine_gun", "machine_gun", "machine_gun", "machine_gun"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 30,
    },

    "scout_car": {
        Name: "Scout Car",
        Health: 200,
        Weapon: ['20mm_autocannon', 'machine_gun'],
        Melee_Resistance: 5,
        Ranged_Resistance: 10,
        Explosive_Resistance: 15,
        Weapon_Skill: 20,
    },

    "light_tank": {
        Name: "Light Tank",
        Health: 250,
        Weapon: ["75mm_cannon", "machine_gun"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 30,
    },

    "assault_tank": {
        Name: "Assault Tank",
        Health: 300,
        Weapon: ["40mm_autocannon", "machine_gun", "machine_gun"],
        Melee_Resistance: 10,
        Ranged_Resistance: 15,
        Explosive_Resistance: 20,
        Weapon_Skill: 40,
    },
};

export default Player_Units;