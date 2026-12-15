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
    types.table({
        title: 'match the public contracts',
        cases: [
            {
                title: 'view',
                assertions() {
                    return [
                        types.of<RuntimeIntrospectionView>().assignableTo<IntrospectionView>(),
                        types.of<keyof RuntimeIntrospectionView>().equal<keyof IntrospectionView>()
                    ];
                }
            },
            {
                title: 'node',
                assertions() {
                    return [
                        types.of<RuntimeIntrospectionNode>().assignableTo<IntrospectionNode>(),
                        types.of<RuntimeIntrospectionNode>().assignableTo<
                            Pick<IntrospectionNode<Readonly<Record<PropertyKey, unknown>>>, 'props'>
                        >(),
                        types.of<keyof RuntimeIntrospectionNode>().equal<keyof IntrospectionNode>()
                    ];
                }
            },
            {
                title: 'list',
                assertions() {
                    return [
                        types.of<RuntimeIntrospectionList>().assignableTo<IntrospectionList>(),
                        types.of<keyof RuntimeIntrospectionList>().equal<keyof IntrospectionList>()
                    ];
                }
            },
            {
                title: 'locator',
                assertions() {
                    return [
                        types.of<RuntimeIntrospectionLocator>().assignableTo<IntrospectionLocator>(),
                        types.of<keyof RuntimeIntrospectionLocator>().equal<keyof IntrospectionLocator>()
                    ];
                }
            },
            {
                title: 'node sequence',
                assertions() {
                    return [
                        types.of<RuntimeNodeSequence>().assignableTo<IntrospectionListLocator>(),
                        types.of<keyof RuntimeNodeSequence>().equal<keyof IntrospectionListLocator>()
                    ];
                }
            }
        ]
    })
]);
