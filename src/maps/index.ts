import { GameScene } from '../scenes/Game';
import map1 from './map1';

const MapScripts: Record<string, (scene: GameScene) => void> = {
    "Map_01": map1,
};

export default MapScripts;
