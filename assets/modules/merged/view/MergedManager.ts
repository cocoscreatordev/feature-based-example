import { _decorator, Prefab, Vec3 } from 'cc';
import { MergedObject } from './MergedObject';
import { MergedLogic } from '../logic/MergedLogic';
import { GameEvents, MergeCollisionEvent, MergeExecuteEvent } from 'db://assets/core/event-bus/GameEvents';
import { eventBus } from 'db://assets/core/event-bus/EventBus';
import { container } from "db://assets/core/di/Container";
import { SERVICE_KEYS } from "db://assets/core/di/types";
import { MergedObjectPool } from "db://assets/core/MergedObjectPool";
import { SingletonComponent } from "db://assets/core/utils/SingletonComponent";

const { ccclass, property } = _decorator;

@ccclass('MergedManager')
export class MergedManager extends SingletonComponent<MergedManager> {
    @property(Prefab) mergedPrefab: Prefab | null = null;
    @property initialPoolSize: number = 20;
    
    protected isPersistent: boolean = true;
    private _pool: MergedObjectPool = new MergedObjectPool();
    private _logic: MergedLogic | null = null;
    private _objectMap: Map<string, MergedObject> = new Map();

    start() {
        console.log('[MergedManager] start');

        console.log('[MergedManager] Dependencies:', {
            prefab: !!this.mergedPrefab,
            container: !!container,
            logic: !!container.get(SERVICE_KEYS.MERGED_LOGIC)
        });

        this._pool.init(this.mergedPrefab, this.node.parent, this.initialPoolSize);

        this._logic = container.get(SERVICE_KEYS.MERGED_LOGIC);

        eventBus.on(GameEvents.MERGE_COLLISION, this.onMergeCollision, this);
        eventBus.on(GameEvents.MERGE_EXECUTE, this.onMergeExecute, this);

        console.log('[MergedManager] Subscribed to events');
    }

    onDestroy() {
        eventBus.off(GameEvents.MERGE_COLLISION, this.onMergeCollision, this);
        eventBus.off(GameEvents.MERGE_EXECUTE, this.onMergeExecute, this);
    }

    registerObject(obj: MergedObject): void {
        if (obj.data) {
            this._objectMap.set(obj.data.uuid, obj);
        }
    }

    private onMergeCollision(event: MergeCollisionEvent): void {
        console.log('[MergedManager] MERGE_COLLISION received', {
            dataA: event.dataA,
            dataB: event.dataB
        });

        if (!this._logic) {
            console.error('[MergedManager] Logic is null!');
            return;
        }

        this._logic.handleCollision(event.dataA, event.dataB);

        if (event.objectA) event.objectA.resetProcessing();
        if (event.objectB) event.objectB.resetProcessing();
    }

    private onMergeExecute(event: MergeExecuteEvent): void {
        console.log('[MergedManager] MERGE_EXECUTE received', event);

        if (event.oldUuids.length < 2) {
            console.error('[MergedManager] Not enough old UUIDs');
            return;
        }

        // Проверяем наличие объектов
        const objA = this._objectMap.get(event.oldUuids[0]);
        const objB = this._objectMap.get(event.oldUuids[1]);

        console.log('[MergedManager] Objects from map:', {
            objA: !!objA,
            objB: !!objB,
            objAValid: objA?.node?.isValid,
            objBValid: objB?.node?.isValid,
            mapSize: this._objectMap.size,
            mapKeys: Array.from(this._objectMap.keys())
        });

        if (!objA || !objB) {
            console.error('[MergedManager] Objects not found in map!');
            return;
        }

        const nodeA = objA.node;
        const nodeB = objB.node;

        if (!nodeA.isValid || !nodeB.isValid) {
            console.error('[MergedManager] Nodes are invalid');
            return;
        }

        console.log('[MergedManager] Performing merge with reuse');

        // Удаляем из карты
        this._objectMap.delete(event.oldUuids[0]);
        this._objectMap.delete(event.oldUuids[1]);

        // Деактивируем B
        console.log('[MergedManager] Despawning nodeB');
        this._pool.despawn(nodeB);

        // Переиспользуем A
        const newPosition = new Vec3(event.position.x, event.position.y, 0);
        console.log('[MergedManager] Reusing nodeA at position', newPosition);
        this._pool.reuseForMerge(nodeA, newPosition);

        objA.setData(event.newData);

        this._objectMap.set(event.newData.uuid, objA);

        console.log('[MergedManager] Merge complete. New UUID:', event.newData.uuid);
        console.log('[MergedManager] Map after merge:', Array.from(this._objectMap.keys()));
    }
}