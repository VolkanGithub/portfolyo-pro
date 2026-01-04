/// <reference types="vite/client" />
/// <reference types="react" />
/// <reference types="react-dom" />

import { ReactThreeFiber } from '@react-three/fiber';

declare global {
  namespace JSX {
    // FIX: ESLint kuralını bu satır için devre dışı bırakıyoruz [cite: 2026-01-04]
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends ReactThreeFiber.IntrinsicElements {}
  }
}