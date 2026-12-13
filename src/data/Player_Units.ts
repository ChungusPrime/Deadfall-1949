export const Player_Units: Record<string, UnitDefinition> = {

    "captain": {
        Name: "Captain",
        Health: 150,
        Weapon: ["revolver"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 50,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "lead_engineer": {
        Name: "Lead Engineer",
        Health: 60,
        Weapon: ["submachine_gun"],
        Bullet_Res: 5,
        Explosive_Res: 5,
        Hazard_Res: 20,
        Weapon_Skill: 20,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "combat_engineer": {
        Name: "Combat Engineer",
        Health: 120,
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon: ["pistol"],
        Weapon_Skill: 30,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "pathfinder": {
        Name: "Pathfinder",
        Health: 80,
        Weapon: ["bolt_action_rifle"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 30,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "pathfinder_sergeant": {
        Name: "Pathfinder Sergeant",
        Health: 100,
        Weapon: ["submachine_gun"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 40,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "rifleman": {
        Name: "Rifleman",
        Health: 100,
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon: ["bolt_action_rifle"],
        Weapon_Skill: 40,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "veteran_rifleman": {
        Name: "Veteran Rifleman",
        Health: 120,
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon: ["semi_automatic_rifle"],
        Weapon_Skill: 85,
        SpriteFrame: 1,
        MoveAnim: "human-move"
    },

    "sergeant": {
        Name: "Sergeant",
        Health: 120,
        Weapon: ["auto_gun"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 50,
        MoveAnim: "human-move"
    },

    "raider": {
        Name: "Raider",
        Health: 100,
        Weapon: ["trenchgun"],
        Bullet_Res: 25,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "flamer": {
        Name: "Flamer",
        Health: 100,
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon: ["flame_thrower"],
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "sterilser": {
        Name: "Sterilser",
        Health: 100,
        Weapon: ["chemical_thrower"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "radio_operator": {
        Name: "Radio Operator",
        Health: 100,
        Weapon: ["bolt_action_rifle"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 10,
        MoveAnim: "human-move"
    },

    "sniper": {
        Name: "Sniper",
        Health: 80,
        Weapon: ["sniper_rifle"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 80,
        MoveAnim: "human-move"
    },

    "spotter": {
        Name: "Spotter",
        Health: 80,
        Weapon: ["submachine_gun"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 25,
        MoveAnim: "human-move"
    },

    "medic": {
        Name: "Medic",
        Health: 100,
        Weapon: ["pistol"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 10,
        HealingRadius: 16,
        MoveAnim: "human-move"
    },

    "assault": {
        Name: "Assault",
        Health: 100,
        Weapon: ["submachine_gun"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "machine_gunner": {
        Name: "Machine Gunner",
        Health: 120,
        Weapon: ["machine_gun"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "howitzer": {
        Name: "Howitzer",
        Health: 200,
        Weapon: ["howitzer"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 20,
        MoveAnim: "human-move"
    },

    "loader": {
        Name: "Loader",
        Health: 100,
        Weapon: ["pistol"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 10,
        MoveAnim: "human-move"
    },

    "gunner": {
        Name: "Gunner",
        Health: 100,
        Weapon: ["pistol"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 10,
        MoveAnim: "human-move"
    },

    "anti_tank": {
        Name: "Anti-Tank",
        Health: 100,
        Weapon: ["anti_tank_rifle"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "commander": {
        Name: "Commander",
        Health: 150,
        Weapon: ["pistol"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 50,
        MoveAnim: "human-move"
    },

    "at_cannon_gunner": {
        Name: "Gunner (AT Cannon)",
        Health: 200,
        Weapon: ["anti_tank_cannon"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 20,
        MoveAnim: "human-move"
    },

    "mortar_gunner": {
        Name: "Gunner (Mortar)",
        Health: 200,
        Weapon: ["mortar"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 20,
        MoveAnim: "human-move"
    },

    "rocket_launcher_gunner": {
        Name: "Gunner (Rocket Launcher)",
        Health: 200,
        Weapon: ["rocket_launcher"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 20,
        MoveAnim: "human-move"
    },

    "heavy_machine_gun_gunner": {
        Name: "Gunner (Heavy Machine Gun)",
        Health: 200,
        Weapon: ["heavy_machine_gun"],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 20,
        MoveAnim: "human-move"
    },

    "land_raider": {
        Name: "Land Raider",
        Health: 300,
        Weapon: ["120mm_cannon", "machine_gun", "machine_gun", "machine_gun", "machine_gun"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "scout_car": {
        Name: "Scout Car",
        Health: 200,
        Weapon: ['20mm_autocannon', 'machine_gun'],
        Bullet_Res: 5,
        Explosive_Res: 10,
        Hazard_Res: 15,
        Weapon_Skill: 20,
        MoveAnim: "human-move"
    },

    "light_tank": {
        Name: "Light Tank",
        Health: 250,
        Weapon: ["75mm_cannon", "machine_gun"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 30,
        MoveAnim: "human-move"
    },

    "assault_tank": {
        Name: "Assault Tank",
        Health: 300,
        Weapon: ["40mm_autocannon", "machine_gun", "machine_gun"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 40,
        MoveAnim: "human-move"
    },

    "auto_turret": {
        Name: "LMG Auto Turret",
        Health: 300,
        Weapon: ["machine_gun"],
        Bullet_Res: 10,
        Explosive_Res: 15,
        Hazard_Res: 20,
        Weapon_Skill: 40,
        MoveAnim: "human-move"
    },



};

export default Player_Units;