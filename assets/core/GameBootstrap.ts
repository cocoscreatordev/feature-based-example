import { _decorator, Component, Prefab, Vec3 } from 'cc';
import { container } from "db://assets/core/di/Container";
import { SERVICE_KEYS } from "db://assets/core/di/types";
import { GameObjectFactory } from "db://assets/core/factory/GameObjectFactory";
import { MergedLogic } from "db://assets/modules/merged/logic/MergedLogic";
import { MergedData } from "db://assets/modules/merged/data/MergedData";
import { v4 as uuidv4 } from 'uuid';
import { MergedObject } from "db://assets/modules/merged/view/MergedObject";

const { ccclass, property } = _decorator;

@ccclass('GameBootstrap')
export class GameBootstrap extends Component {
    @property(Prefab) mergedPrefab: Prefab | null = null;

    start() {
        const factory = new GameObjectFactory();
        container.set(SERVICE_KEYS.GAME_OBJECT_FACTORY, factory);

        const logic = new MergedLogic();
        container.set(SERVICE_KEYS.MERGED_LOGIC, logic);

        // Тестовый спавн (для демонстрации)
        this.schedule(() => {
            const pos = new Vec3(
                this.getRandomArbitrary(-220, 220),
                this.getRandomArbitrary(-200, 200),
                0
            );

            const node = factory.spawnAtPosition(this.mergedPrefab, pos, this.node.parent);
            const data = MergedData.fromVec3(uuidv4(), 1, pos);

            // Устанавливаем данные объекту
            const mergedObj = node.getComponent(MergedObject);
            if (mergedObj) {
                mergedObj.setData(data);
            }
        }, 0.5, 1024, 0.5);
    }

    getRandomArbitrary(min: number, max: number): number {
        return Math.random() * (max - min) + min;
    }
}