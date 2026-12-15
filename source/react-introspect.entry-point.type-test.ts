import { suite, test } from '@overkill-dev/test';
import { types } from '@overkill-dev/type-test';
import React from 'react';
import type {
    GivenChildren,
    IntrospectionError,
    IntrospectionList,
    IntrospectionListLocator,
    IntrospectionLocator,
    IntrospectionNode,
    IntrospectionNodeState,
    IntrospectionOptions,
    IntrospectionRefMatcher,
    IntrospectionRefRule,
    IntrospectionRefTarget,
    IntrospectionSelector,
    IntrospectionView,
    IntrospectionWarning,
    RenderedChildren
} from './public/public-types.ts';
import {
    createFakeRefNode,
    matchRefs
} from './refs/ref-matching.ts';
import {
    createIntrospect,
    introspect
} from './react-introspect.entry-point.ts';

type ButtonProps = {
    readonly disabled: boolean;
    readonly label: string;
    readonly onSave: () => number;
};

type ButtonPublicProps = {
    readonly disabled: boolean;
    readonly label: string;
    readonly onSave: () => number;
};

type IntrinsicButtonType = 'button' | 'reset' | 'submit' | undefined;

type ButtonNode = IntrospectionNode<ButtonPublicProps, typeof Button>;

type HostSchema = {
    readonly button: {
        readonly disabled: boolean;
        readonly type: 'button' | 'submit';
    };
};

function Button(props: React.PropsWithChildren<ButtonProps>): React.ReactNode {
    Reflect.ownKeys(props);

    return null;
}

function introspectButton(): IntrospectionView {
    return introspect(React.createElement(Button, {
        disabled: true,
        label: 'Save',
        onSave() {
            return 1;
        }
    }));
}

export const testNode = suite('react-introspect entry point', [
    test('returns disposable views', function (scope) {
        const view = introspectButton();

        scope.assert(types.of(view).assignableTo<IntrospectionView>());
        scope.assert(types.of(view).assignableTo<Disposable>());

        return scope.assert.collect();
    }),
    test('accepts public option shapes', function (scope) {
        const options = { depth: 1, warningMode: 'throw' } as const;
        const refOptions = {
            refs: {
                input: createFakeRefNode({
                    focus() {
                        return undefined;
                    }
                })
            }
        };

        scope.assert(types.of(options).assignableTo<IntrospectionOptions>());
        scope.assert(types.of(refOptions).assignableTo<IntrospectionOptions>());

        return scope.assert.collect();
    }),
    types.table({
        title: 'diagnostic and node state shapes',
        cases: [
            {
                title: 'warning',
                assertions() {
                    return [ types.of({ message: 'warning', cause: undefined }).assignableTo<IntrospectionWarning>() ];
                }
            },
            {
                title: 'error',
                assertions() {
                    return [ types.of({ cause: undefined, message: 'error' }).assignableTo<IntrospectionError>() ];
                }
            },
            {
                title: 'node state',
                assertions() {
                    return [
                        types
                            .of({ activityMode: undefined, reason: undefined, rendered: true, visible: true })
                            .assignableTo<IntrospectionNodeState>(),
                        types.of<IntrospectionNodeState['reason']>().equal<
                            'activity' | 'depth' | 'suspended' | 'unsupported' | undefined
                        >()
                    ];
                }
            },
            {
                title: 'not rendered children',
                assertions() {
                    return [
                        types.of<Extract<RenderedChildren, { readonly status: 'notRendered'; }>['reason']>().equal<
                            'unsupported'
                        >()
                    ];
                }
            }
        ]
    }),
    test('types component nodes from component props', function (scope) {
        const button = introspectButton().find(Button);

        if (button !== undefined) {
            scope.assert(types.of(button).assignableTo<ButtonNode>());
            scope.assert(types.of(button.props.label).equal<string>());
            scope.assert(types.of(button.props.disabled).equal<boolean>());
            scope.assert(types.of(button.props.onSave()).equal<number>());
            scope.assert(types.of(button.givenChildren).assignableTo<GivenChildren>());
            scope.assert(types.of(button.renderedChildren).assignableTo<RenderedChildren>());
        }

        return scope.assert.collect();
    }),
    test('picks and omits component props', function (scope) {
        const button = introspectButton().find(Button);

        if (button !== undefined) {
            scope.assert(
                types.of(button.pickProps([ 'label', 'disabled' ])).equal<Pick<ButtonProps, 'disabled' | 'label'>>()
            );
            scope.assert(
                types.of(button.omitProps([ 'onSave' ])).equal<
                    { readonly disabled: boolean; readonly label: string; }
                >()
            );
        }

        return scope.assert.collect();
    }),
    test('types nested component queries', function (scope) {
        const button = introspectButton().find(Button);

        if (button !== undefined) {
            scope.assert(
                types.of(button.find(Button)).equal<ButtonNode | undefined>()
            );
            scope.assert(
                types.of(button.findAll(Button)).assignableTo<IntrospectionList<ButtonPublicProps, typeof Button>>()
            );
            scope.assert(
                types.of(button.findClosest(Button)).equal<
                    ButtonNode | undefined
                >()
            );
        }

        return scope.assert.collect();
    }),
    test('rejects unknown and reserved component props', function (scope) {
        const button = introspectButton().find(Button);

        if (button !== undefined) {
            scope.assert(
                types
                    .ofCall(function () {
                        button.pickProps([ 'label', 'missing' ]);
                    })
                    .isRejected('argument-type')
            );
            scope.assert(types.of(button.props).lacksKey<'children'>());
        }

        return scope.assert.collect();
    }),
    test('types selector queries by component', function (scope) {
        const found = introspectButton().find({
            props: {
                label: 'Save'
            },
            type: Button
        });

        scope.assert(types.of(found).equal<ButtonNode | undefined>());

        return scope.assert.collect();
    }),
    test('types component locators', function (scope) {
        const view = introspectButton();
        const buttonLocator = view.locate(Button);

        scope.assert(
            types.of(buttonLocator).assignableTo<IntrospectionLocator<ButtonPublicProps, typeof Button>>()
        );
        scope.assert(types.of(buttonLocator.callProp('onSave')).equal<number>());
        scope.assert(
            types.of(view.locateAll(Button)).assignableTo<IntrospectionListLocator<ButtonPublicProps, typeof Button>>()
        );

        return scope.assert.collect();
    }),
    test('types located component nodes', function (scope) {
        const view = introspectButton();
        const buttonLocator = view.locate(Button);
        const buttonListLocator = view.locateAll(Button);

        if (buttonLocator.node !== undefined) {
            scope.assert(types.of(buttonLocator.node.props.label).equal<string>());
        }

        if (buttonListLocator.first !== undefined) {
            scope.assert(types.of(buttonListLocator.first.props.onSave()).equal<number>());
        }

        return scope.assert.collect();
    }),
    test('types host nodes from a host schema', function (scope) {
        const hostButton = introspect<HostSchema>(React.createElement('button'), {}).find('button');

        if (hostButton !== undefined) {
            scope.assert(types.of(hostButton.props.disabled).equal<boolean>());
            scope.assert(types.of(hostButton.props.type).equal<'button' | 'submit'>());
            scope.assert(
                types.of(hostButton.pickProps([ 'disabled', 'type' ])).equal<
                    Pick<HostSchema['button'], 'disabled' | 'type'>
                >()
            );
        }

        return scope.assert.collect();
    }),
    test('types host locators from a host schema', function (scope) {
        const hostLocator = introspect<HostSchema>(React.createElement('button'), {}).locate('button');

        if (hostLocator.node !== undefined) {
            scope.assert(types.of(hostLocator.node.props.type).equal<'button' | 'submit'>());
        }

        return scope.assert.collect();
    }),
    test('keeps host props unknown without a host schema', function (scope) {
        const unknownHost = introspectButton().find('button');

        if (unknownHost !== undefined) {
            scope.assert(types.of(unknownHost.props).equal<unknown>());
        }

        return scope.assert.collect();
    }),
    test('accepts host selectors', function (scope) {
        const selector = {
            has: { type: 'strong' as const },
            props: { disabled: true },
            textContent: /save/iu,
            type: 'button' as const,
            where(node: IntrospectionNode<HostSchema['button'], 'button', HostSchema>) {
                return node.name === 'button';
            }
        };

        scope.assert(
            types.of(selector).assignableTo<IntrospectionSelector<HostSchema, HostSchema['button'], 'button'>>()
        );

        return scope.assert.collect();
    }),
    test('types fake ref nodes and ref rules', function (scope) {
        const fakeInput = createFakeRefNode({
            focus() {
                return 1;
            }
        });
        const buttonRefRule: IntrospectionRefRule<HostSchema, 'button'> = {
            node: fakeInput,
            props: { type: 'submit' },
            type: 'button',
            where(target) {
                scope.assert(types.of(target).assignableTo<IntrospectionRefTarget<HostSchema['button'], 'button'>>());

                return target.props.disabled;
            }
        };

        scope.assert(types.of(fakeInput.focus()).equal<1>());
        scope.assert(types.of(buttonRefRule).assignableTo<IntrospectionRefRule<HostSchema, 'button'>>());

        return scope.assert.collect();
    }),
    test('types ref matchers', function (scope) {
        const refMatcher = matchRefs<HostSchema>([
            {
                node: createFakeRefNode({
                    focus() {
                        return 1;
                    }
                }),
                props: { type: 'submit' },
                type: 'button'
            }
        ]);
        const [ firstRule ] = refMatcher.rules;

        scope.assert(types.of(refMatcher).assignableTo<IntrospectionRefMatcher<HostSchema>>());
        scope.assert(types.of({ refs: refMatcher }).assignableTo<IntrospectionOptions<HostSchema>>());

        if (firstRule !== undefined) {
            scope.assert(types.of(firstRule).assignableTo<IntrospectionRefRule<HostSchema>>());
        }

        return scope.assert.collect();
    }),
    test('types intrinsic elements without reserved props', function (scope) {
        const intrinsicButton = introspect<React.JSX.IntrinsicElements>(React.createElement('form')).find('button');

        if (intrinsicButton !== undefined) {
            scope.assert(types.of(intrinsicButton.props.type).equal<IntrinsicButtonType>());
            scope.assert(types.of(intrinsicButton.props).lacksKey<'children'>());
            scope.assert(types.of(intrinsicButton.props).lacksKey<'key'>());
            scope.assert(types.of(intrinsicButton.props).lacksKey<'ref'>());
        }

        return scope.assert.collect();
    }),
    test('binds the host schema and defaults with createIntrospect', function (scope) {
        const introspectForm = createIntrospect<React.JSX.IntrinsicElements>({ depth: 2, transparent: [ Button ] });

        const defaultView = introspectForm(React.createElement('form'));
        const fullView = introspectForm(React.createElement('form'), { depth: 'full' });

        scope.assert(types.of(defaultView.find('button')?.props.type).equal<IntrinsicButtonType>());
        scope.assert(types.of(fullView).equal<IntrospectionView<React.JSX.IntrinsicElements>>());
        scope.assert(
            types
                .ofCall(function () {
                    introspectForm(React.createElement('form'), { depth: 'deep' });
                })
                .isRejected('argument-type')
        );

        return scope.assert.collect();
    })
]);
