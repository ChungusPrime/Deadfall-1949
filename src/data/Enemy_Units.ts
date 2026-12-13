const Enemy_Units: Record<string, UnitDefinition> = {
    "zombie": {
        Name: "Zombie",
        Health: 10,
        Weapon: ["zombie_claw"],
        Bullet_Res: 5,
        Explosive_Res: 5,
        Hazard_Res: 5,
        Weapon_Skill: 90,
        SpriteFrame: 5,
        MoveAnim: "zombie-move"
    },
    "blight_fiend": {
        Name: "Blight Fiend",
        Health: 10,
        Weapon: ["acid_spit"],
        Bullet_Res: 5,
        Explosive_Res: 5,
        Hazard_Res: 5,
        Weapon_Skill: 90,
        SpriteFrame: 8,
        MoveAnim: "blight-fiend-move"
    },
};

export default Enemy_Units;
