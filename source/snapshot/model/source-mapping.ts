import React from 'react';
import { getElementKind } from '../shape/snapshot-shape.ts';
import { readPublicProps } from '../../react-elements/public-props.ts';
import { isEmptyReactNode, isIterable } from '../../values/value-kinds.ts';
import type {
    SnapshotProps,
    SnapshotSourceElement,
    SnapshotSourceNode,
    SnapshotSourceOutput,
    SnapshotSourceRenderStatus
} from './snapshot-contract.ts';

const noInternalPropKeys = new Set<PropertyKey>();

function flattenReactNodes(children: unknown): readonly unknown[] {
    if (Array.isArray(children)) {
        return children.flatMap(flattenReactNodes);
    }

    if (isIterable(children) && !React.isValidElement(children)) {
        return Array.from(children).flatMap(flattenReactNodes);
    }

    return [ children ];
}

function buildSourceElement(
    element: React.ReactElement<SnapshotProps>,
    children: readonly SnapshotSourceNode[]
): SnapshotSourceElement {
    return {
        activityMode: undefined,
        caughtError: undefined,
        givenChildren: children,
        key: element.key ?? null,
        kind: 'element',
        props: readPublicProps(element.props, noInternalPropKeys),
        output: getElementKind(element.type) === 'component'
            ? { reason: 'depth', status: 'notRendered' }
            : { children: 'given', status: 'rendered' },
        type: element.type,
        hostVisibility: 'visible'
    };
}

function toSourceNode(node: unknown): SnapshotSourceNode {
    if (isEmptyReactNode(node)) {
        return { kind: 'empty', value: node, hostVisibility: 'visible' };
    }

    if (typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') {
        return { kind: 'text', value: String(node), hostVisibility: 'visible' };
    }

    if (React.isValidElement<SnapshotProps>(node)) {
        const children = flattenReactNodes(node.props.children).map(toSourceNode);
        return buildSourceElement(node, Object.freeze(children));
    }

    return { kind: 'opaque', value: node, hostVisibility: 'visible' };
}

export function toSnapshotSourceNodes(children: unknown): readonly SnapshotSourceNode[] {
    return Object.freeze(flattenReactNodes(children).map(toSourceNode));
}

export function toSourceElement(element: React.ReactElement<SnapshotProps>): SnapshotSourceElement {
    return buildSourceElement(element, toSnapshotSourceNodes(element.props.children));
}

export function toSourceOutput(
    renderStatus: SnapshotSourceRenderStatus,
    children: readonly SnapshotSourceNode[]
): SnapshotSourceOutput {
    return renderStatus.status === 'rendered' ? { children, status: 'rendered' } : renderStatus;
}
