import { eventBus } from "db://assets/core/event-bus/EventBus";
import { GameEvents, MergeExecuteEvent } from "db://assets/core/event-bus/GameEvents";
import { MergedData } from "../data/MergedData";
import { v4 as uuidv4 } from 'uuid';
import { IMergedLogic } from "db://assets/modules/merged/logic/IMergedLogic";

export class MergedLogic implements IMergedLogic {
    public canMerge(dataA: MergedData, dataB: MergedData): boolean {
        return dataA.level === dataB.level;
    }

    public calculateMergeResult(dataA: MergedData, dataB: MergedData): MergedData {
        const newUuid = uuidv4();
        const newLevel = dataA.level + 1;
        const newPosition = this.calculateMergePosition(dataA.position, dataB.position);

        return new MergedData(newUuid, newLevel, newPosition);
    }

    public calculateMergePosition(
        posA: { x: number; y: number },
        posB: { x: number; y: number }
    ): { x: number; y: number } {
        return {
            x: (posA.x + posB.x) / 2,
            y: (posA.y + posB.y) / 2
        };
    }

    public handleCollision(dataA: MergedData, dataB: MergedData): void {
        console.log('[MergedLogic] handleCollision', {
            dataA: { uuid: dataA.uuid, level: dataA.level },
            dataB: { uuid: dataB.uuid, level: dataB.level }
        });

        if (!this.canMerge(dataA, dataB)) {
            console.log('[MergedLogic] Cannot merge - different levels');
            return;
        }

        const newData = this.calculateMergeResult(dataA, dataB);

        console.log('[MergedLogic] Merge result calculated:', newData);

        const event: MergeExecuteEvent = {
            oldUuids: [dataA.uuid, dataB.uuid],
            newData: newData,
            position: newData.position
        };

        console.log('[MergedLogic] Emitting MERGE_EXECUTE', event);
        eventBus.emit(GameEvents.MERGE_EXECUTE, event);
    }
}