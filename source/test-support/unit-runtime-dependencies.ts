import timersPromises from 'node:timers/promises';
import { createDeterministicClock } from '@enormora/clock/deterministic-clock';
import type { Clock } from '@enormora/clock';
import type {
    IntrospectionMacrotasks,
    IntrospectionRuntimeDependencies
} from '../reconciler/scheduling/runtime-dependencies-types.ts';

const unitClockStart = 0n;

const schedulerMacrotasks: IntrospectionMacrotasks = {
    async waitForNext() {
        await timersPromises.setImmediate();
    }
};

function createUnitClock(): Clock {
    return createDeterministicClock({
        initialUnixEpochMicroseconds: unitClockStart
    });
}

export function createUnitRuntimeDependencies(): IntrospectionRuntimeDependencies {
    return {
        clock: createUnitClock(),
        macrotasks: schedulerMacrotasks
    };
}
