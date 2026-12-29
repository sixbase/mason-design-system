/// <reference types="astro/client" />

declare namespace React {
  interface HTMLAttributes<T> {
    /** React 18 passes this through as a plain attribute */
    inert?: '' | undefined;
  }
}
