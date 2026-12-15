import { suite, test } from '@overkill-dev/test';
import { types } from '@overkill-dev/type-test';
import type {
    IntrospectionList,
    IntrospectionListLocator,
    IntrospectionLocator,
    IntrospectionNode,
    IntrospectionView
} from '../../public/public-types.ts';
import type {
    RuntimeIntrospectionList,
    RuntimeIntrospectionLocator,
    RuntimeIntrospectionNode,
    RuntimeIntrospectionView,
    RuntimeNodeSequence
} from './runtime-types.ts';

declare const node: RuntimeIntrospectionNode;
declare const list: RuntimeIntrospectionList;
declare const view: RuntimeIntrospectionView;

export const testNode = suite('runtime types', [
    test('keep query results in the runtime type family', function (scope) {
        scope.assert(types.of(node.callProp('onClick', 'value')).equal<unknown>());
        scope.assert(types.of(node.find('button')).equal<RuntimeIntrospectionNode | undefined>());
        scope.assert(types.of(list.filterBy('button')).equal<RuntimeIntrospectionList>());
        scope.assert(types.of(view.locate('button').node).equal<RuntimeIntrospectionNode | undefined>());

        return scope.assert.collect();
    }),
    test('satisfy the public contracts', function (scope) {
        scope.assert(types.of<RuntimeIntrospectionView>().assignableTo<IntrospectionView>());
        scope.assert(types.of<RuntimeIntrospectionNode>().assignableTo<IntrospectionNode>());
        scope.assert(
            types.of<RuntimeIntrospectionNode>().assignableTo<
                Pick<IntrospectionNode<Readonly<Record<PropertyKey, unknown>>>, 'props'>
            >()
        );
        scope.assert(types.of<RuntimeIntrospectionList>().assignableTo<IntrospectionList>());
        scope.assert(types.of<RuntimeIntrospectionLocator>().assignableTo<IntrospectionLocator>());
        scope.assert(types.of<RuntimeNodeSequence>().assignableTo<IntrospectionListLocator>());

        return scope.assert.collect();
    }),
    test('expose exactly the public members', function (scope) {
        scope.assert(types.of<keyof RuntimeIntrospectionView>().equal<keyof IntrospectionView>());
        scope.assert(types.of<keyof RuntimeIntrospectionNode>().equal<keyof IntrospectionNode>());
        scope.assert(types.of<keyof RuntimeIntrospectionList>().equal<keyof IntrospectionList>());
        scope.assert(types.of<keyof RuntimeIntrospectionLocator>().equal<keyof IntrospectionLocator>());
        scope.assert(types.of<keyof RuntimeNodeSequence>().equal<keyof IntrospectionListLocator>());

        return scope.assert.collect();
    })
]);
