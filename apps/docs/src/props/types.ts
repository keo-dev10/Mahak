export interface PropDef {
  name: string;
  /** TypeScript type as written for users. Shown left-to-right. */
  type: string;
  /** Default value as code, e.g. `'md'` or `false`. Omit when there is none. */
  default?: string;
  description: string;
  required?: boolean;
}

/** A group of props, so «props of this component» and «props it inherits» can be listed separately. */
export interface PropsGroup {
  title?: string;
  props: PropDef[];
}
