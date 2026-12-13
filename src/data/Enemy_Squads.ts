const EnemySquads: Record<string, SquadDefinition> = {

    "small_zombie_horde": {
        Name: "Zombie Horde",
        BaseUnits: ['blight_fiend', 'blight_fiend', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie'],
        MoveSpeed: 10,
    },

    "medium_zombie_horde": {
        Name: "Zombie Horde",
        BaseUnits: ['blight_fiend', 'blight_fiend', 'blight_fiend', 'blight_fiend', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie', 'zombie'],
        MoveSpeed: 10,
    },



}

export default EnemySquads;