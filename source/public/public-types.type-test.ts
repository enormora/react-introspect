import { suite, test } from '@overkill-dev/test';
import { types } from '@overkill-dev/type-test';
import type React from 'react';
import type {
    IntrospectionList,
    IntrospectionNode,
    IntrospectionOptions,
    IntrospectionSelector,
    IntrospectionView
} from './public-types.ts';

type HostSchema = {
    readonly button: {
        readonly disabled: boolean;
        readonly title: string;
    };
};

declare const Page: React.FC<{ readonly title: string; }>;
declare const MemoPage: React.MemoExoticComponent<typeof Page>;
declare const view: IntrospectionView<HostSchema>;
declare const buttonNode: IntrospectionNode<HostSchema['button'], 'button', HostSchema>;
declare const selector: IntrospectionSelector<HostSchema, HostSchema['button'], 'button'>;

type IconProps = { readonly name: string; };
type TabSettings = {
    readonly icon: React.ReactElement<IconProps>;
    readonly theme: { readonly name: string; };
};
type TabProps = {
    readonly actions: readonly React.ReactNode[];
    readonly badge: React.ReactNode;
    readonly config: { readonly icon: React.ReactElement<IconProps>; };
    readonly icon: React.ReactElement<IconProps>;
    readonly label: string;
    readonly lookup: ReadonlyMap<string, number>;
    readonly onSelect: (id: string) => void;
    readonly settings: TabSettings;
    readonly tags: readonly string[];
    readonly user: { readonly name: string; readonly roles: readonly string[]; };
};

declare const Tab: React.FC<TabProps>;
declare function isIntrospectionNode(value: unknown): value is IntrospectionNode;
declare const tabView: IntrospectionView;

export const testNode = suite('public types', [
    test('types host schema queries', function (scope) {
        scope.assert(
            types.of(view.find('button')).equal<
                IntrospectionNode<HostSchema['button'], 'button', HostSchema> | undefined
            >()
        );
        scope.assert(
            types.of(view.findAll('button')).assignableTo<
                IntrospectionList<HostSchema['button'], 'button', HostSchema>
            >()
        );
        scope.assert(types.of(buttonNode.props.disabled).equal<boolean>());
        scope.assert(
            types.of(buttonNode.pickProps([ 'title', 'disabled' ])).equal<
                Pick<HostSchema['button'], 'disabled' | 'title'>
            >()
        );
        scope.assert(
            types.of(selector).assignableTo<IntrospectionSelector<HostSchema, HostSchema['button'], 'button'>>()
        );

        return scope.assert.collect();
    }),
    test('requires at least two known keys when picking node props', function (scope) {
        scope.assert(
            types
                .ofCall(function () {
                    buttonNode.pickProps([ 'title' ]);
                })
                .isRejected('argument-type')
        );
        scope.assert(
            types
                .ofCall(function () {
                    buttonNode.pickProps([]);
                })
                .isRejected('argument-type')
        );

        return scope.assert.collect();
    }),
    test('types locator results as optional', function (scope) {
        const locator = view.locate('button');

        scope.assert(
            types.of(locator.pickProps([ 'title', 'disabled' ])).equal<
                Pick<HostSchema['button'], 'disabled' | 'title'> | undefined
            >()
        );
        scope.assert(types.of(locator.props).equal<HostSchema['button'] | undefined>());
        scope.assert(types.of(locator.type).equal<'button' | undefined>());

        return scope.assert.collect();
    }),
    test('requires at least two known keys when picking locator props', function (scope) {
        const locator = view.locate('button');

        scope.assert(
            types
                .ofCall(function () {
                    locator.pickProps([ 'title' ]);
                })
                .isRejected('argument-type')
        );
        scope.assert(
            types
                .ofCall(function () {
                    locator.pickProps([ 'title', 'missing' ]);
                })
                .isRejected('argument-type')
        );

        return scope.assert.collect();
    }),
    test('accepts components as depth and transparency options', function (scope) {
        const hostOptions = { depth: 'full', strictMode: false } as const;
        const componentOptions = { depthFrom: Page, transparent: [ MemoPage ] };
        const hostDepthFrom = { depthFrom: 'main' };
        const hostTransparent = { transparent: [ 'section' ] };

        scope.assert(types.of(hostOptions).assignableTo<IntrospectionOptions<HostSchema>>());
        scope.assert(types.of(componentOptions).assignableTo<IntrospectionOptions>());
        scope.assert(types.of(hostDepthFrom).notAssignableTo<IntrospectionOptions>());
        scope.assert(types.of(hostTransparent).notAssignableTo<IntrospectionOptions>());

        return scope.assert.collect();
    }),
    test('exposes element props as introspection nodes', function (scope) {
        const tab = tabView.find(Tab);

        if (tab !== undefined) {
            scope.assert(types.of(tab.props.icon.props.name).equal<string>());
            scope.assert(types.of(tab.props.config.icon.textContent).equal<string>());
            scope.assert(types.of(tab.props.settings.icon.props.name).equal<string>());
            scope.assert(types.of(tab.props.settings).notEqual<TabSettings>());
            scope.assert(types.of(tab.props.config).notEqual<TabProps['config']>());
        }

        return scope.assert.collect();
    }),
    test('keeps props without elements unchanged', function (scope) {
        const tab = tabView.find(Tab);

        if (tab !== undefined) {
            scope.assert(types.of(tab.props.label).equal<string>());
            scope.assert(types.of(tab.props.onSelect).equal<(id: string) => void>());
            scope.assert(types.of(tab.props.user).equal<TabProps['user']>());
            scope.assert(types.of(tab.props.tags).equal<readonly string[]>());
            scope.assert(types.of(tab.props.lookup).equal<ReadonlyMap<string, number>>());
            scope.assert(types.of(tab.props.settings.theme).equal<TabSettings['theme']>());
        }

        return scope.assert.collect();
    }),
    test('exposes React node props as introspection values', function (scope) {
        const tab = tabView.find(Tab);

        if (tab !== undefined) {
            scope.assert(types.of<'Inbox'>().assignableTo<typeof tab.props.badge>());
            scope.assert(types.of<null>().assignableTo<typeof tab.props.badge>());

            const { badge } = tab.props;

            if (isIntrospectionNode(badge)) {
                scope.assert(types.of(badge).assignableTo<typeof tab.props.badge>());
                scope.assert(types.of(badge.textContent).equal<string>());
            }

            scope.assert(types.of(tab.props.actions).assignableTo<readonly (typeof tab.props.badge)[]>());
        }

        return scope.assert.collect();
    })
]);
