import type React from 'react';
import type { IntrospectionConsoleDiagnostics } from '../diagnostics/render-diagnostics.ts';
import type { IntrospectionOptions } from '../public/public-types.ts';
import { createIntrospectionReconcilerModule } from '../reconciler/root/root-lifecycle.ts';
import type { IntrospectionRuntimeDependencies } from '../reconciler/scheduling/runtime-dependencies-types.ts';
import type { RuntimeIntrospectionView } from '../runtime/types/runtime-types.ts';
import { createIntrospectionViewModule, type IntrospectionViewModule } from '../runtime/view/view.ts';
import { createUnitRuntimeDependencies } from './unit-runtime-dependencies.ts';

const isolatedConsoleDiagnostics: IntrospectionConsoleDiagnostics = {
    subscribe() {
        return undefined;
    }
};

export function createUnitIntrospectionViewModule(): IntrospectionViewModule {
    return createIntrospectionViewModule({
        consoleDiagnostics: isolatedConsoleDiagnostics,
        reconciler: createIntrospectionReconcilerModule({
            runtime: createUnitRuntimeDependencies()
        })
    });
}

export function createUnitIntrospectionView(
    element: React.ReactElement,
    options: IntrospectionOptions = {},
    consoleDiagnostics: IntrospectionConsoleDiagnostics = isolatedConsoleDiagnostics,
    runtimeDependencies: IntrospectionRuntimeDependencies = createUnitRuntimeDependencies()
): RuntimeIntrospectionView {
    const viewModule = createIntrospectionViewModule({
        consoleDiagnostics,
        reconciler: createIntrospectionReconcilerModule({
            runtime: runtimeDependencies
        })
    });

    return viewModule.createView(element, options);
}
