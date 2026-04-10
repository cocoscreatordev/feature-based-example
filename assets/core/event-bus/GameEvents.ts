import { MergedData } from "db://assets/modules/merged/data/MergedData";
import { MergedObject } from "db://assets/modules/merged/view/MergedObject";

export enum GameEvents {
    MERGE_COLLISION = 'MERGE_COLLISION',
    MERGE_EXECUTE = 'MERGE_EXECUTE',
}

export interface MergeCollisionEvent {
    dataA: MergedData;
    dataB: MergedData;
    objectA?: MergedObject;
    objectB?: MergedObject;
}

export interface MergeExecuteEvent {
    oldUuids: string[];
    newData: MergedData;
    position: { x: number; y: number };
}