// Vite resolves this for the workbench and docs; only stories use it
declare module '*.svg?url' {
  const url: string;
  export default url;
}
