import { Button } from '../button/Button';
import type { ButtonProps } from '../button/Button';
import { safeHref } from './safe-url';

/** What a message offers next: a page to go to (`href`) or something to do here (`onClick`). */
export type MessageAction = { label: string } & (
  | { href: string; onClick?: () => void }
  | { href?: undefined; onClick: () => void }
);

/** A link or a real button, whichever the action is. Alert and EmptyState share it. */
export function ActionButton({
  action,
  ...props
}: { action: MessageAction } & Pick<ButtonProps, 'variant' | 'size' | 'className'>) {
  if (action.href === undefined) {
    return (
      <Button {...props} onClick={action.onClick}>
        {action.label}
      </Button>
    );
  }
  return (
    <Button {...props} asChild>
      <a href={safeHref(action.href)} onClick={action.onClick}>
        {action.label}
      </a>
    </Button>
  );
}
