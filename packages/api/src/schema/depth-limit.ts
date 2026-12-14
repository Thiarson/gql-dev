import { GraphQLError, Kind } from 'graphql';
import type { FieldNode, SelectionNode, SelectionSetNode, ValidationRule } from 'graphql';

export const depthLimit = (maxDepth: number): ValidationRule => {
  return function rule(context) {
    const fragmentDepths = new Map<string, number>();

    function blockDepth(block: SelectionSetNode): number {
      let deepest = 0;
      for (const item of block.selections) {
        deepest = Math.max(deepest, itemDepth(item));
      }
      return deepest;
    }

    function itemDepth(item: SelectionNode): number {
      if (item.kind === Kind.FIELD) return fieldDepth(item);
      if (item.kind === Kind.INLINE_FRAGMENT) return blockDepth(item.selectionSet);
      return fragmentDepth(item.name.value);
    }

    function fieldDepth(field: FieldNode): number {
      if (field.name.value.startsWith('__')) return 0;
      if (!field.selectionSet) return 1;
      return 1 + blockDepth(field.selectionSet);
    }

    function fragmentDepth(name: string): number {
      const known = fragmentDepths.get(name);
      if (known !== undefined) return known;

      fragmentDepths.set(name, 0);

      const fragment = context.getFragment(name);
      const depth = fragment ? blockDepth(fragment.selectionSet) : 0;
      fragmentDepths.set(name, depth);
      return depth;
    }

    return {
      OperationDefinition(operation) {
        if (blockDepth(operation.selectionSet) > maxDepth) {
          context.reportError(new GraphQLError(`Query is deeper than ${maxDepth} levels.`, { nodes: operation }));
        }
      }
    }
  }
}
