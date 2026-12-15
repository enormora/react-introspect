import { suite, test } from '@overkill-dev/test';
import React from 'react';
import { createUnitIntrospectionView } from '../../test-support/unit-view.ts';

export const testNode = suite('unit introspection view', [
    test('creates views through the unit module graph', function (scope) {
        const view = createUnitIntrospectionView(React.createElement('main', null, 'unit'));

        scope.assert.equal(view.textContent, 'unit');

        return scope.assert.collect();
    })
]);
