import timers from 'node:timers';
import { suite, test } from '@overkill-dev/test';
import { createUnitRuntimeDependencies } from '../../test-support/unit-runtime-dependencies.ts';

export const testNode = suite('introspection runtime dependencies', [
    test('creates deterministic unit runtime dependencies', async function (scope) {
        const runtime = createUnitRuntimeDependencies();
        const events: string[] = [];

        timers.setImmediate(function recordMacrotask() {
            events.push('macrotask');
        });
        await runtime.macrotasks.waitForNext();

        scope.assert.deepEqual({
            currentMonotonicMicroseconds: runtime.clock.currentMonotonicMicroseconds,
            currentUnixEpochMicroseconds: runtime.clock.currentUnixEpochMicroseconds,
            currentUnixEpochMilliseconds: runtime.clock.currentUnixEpochMilliseconds
        }, {
            currentMonotonicMicroseconds: 0n,
            currentUnixEpochMicroseconds: 0n,
            currentUnixEpochMilliseconds: 0
        });
        scope.assert.deepEqual(events, [ 'macrotask' ]);

        return scope.assert.collect();
    })
]);
