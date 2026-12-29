import './Preview.css';

interface PreviewProps {
  children: React.ReactNode;
  /** Stack items vertically instead of wrapping horizontally */
  stack?: boolean;
  /** Remove canvas padding — for full-width components (Header, Footer) */
  flush?: boolean;
}

export function Preview({ children, stack, flush }: PreviewProps) {
  return (
    <div className={['ds-preview', stack && 'ds-preview--stack', flush && 'ds-preview--flush'].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}
