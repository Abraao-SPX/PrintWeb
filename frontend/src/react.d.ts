declare module "react" {
  export interface FC<P = {}> {
    (props: P & { children?: React.ReactNode }): React.ReactElement<any, any>;
    displayName?: string;
  }
  export interface CSSProperties {}
  export function useState<T>(initialState: T | (() => T)): [T, (value: T | ((val: T) => T)) => void];
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useRef<T>(initialValue: T | null): { current: T | null };
  export function useTransition(): [boolean, (callback: () => void | Promise<void>) => void];
  export interface ReactElement<P = any, T extends string | JSXElementConstructor<any> = string | JSXElementConstructor<any>> {
    type: T;
    props: P;
    key: Key | null;
  }
  export type JSXElementConstructor<P> = ((props: P) => ReactElement | null) | (new (props: P) => Component<P, any>);
  export type ReactNode = ReactElement | string | number | boolean | null | undefined;
  export type Key = string | number;
  export class Component<P = {}, S = {}> {
    constructor(props: P);
    render(): ReactNode;
  }
  export const Fragment: FC;
}

declare module "react/jsx-runtime" {
  export function jsx(type: any, props: any): any;
  export function jsxs(type: any, props: any): any;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elem: string]: any;
  }
  interface Element {}
  interface ElementAttributesProperty {
    props: any;
  }
  interface ElementChildrenAttribute {
    children: any;
  }
}
