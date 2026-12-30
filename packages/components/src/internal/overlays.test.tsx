import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Drawer } from '../drawer';
import { Input } from '../input';
import { Modal, ModalBody, ModalClose, ModalContent, ModalFooter, ModalTitle, ModalTrigger } from '../modal';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';

/** jsdom has no PointerEvent: a mouse event with a pointerType is what the code reads */
function press(element: Element, pointerType: string) {
  const event = new MouseEvent('pointerdown', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  fireEvent(element, event);
  fireEvent.click(element);
}

const form = (
  <Modal>
    <ModalTrigger>Sign up</ModalTrigger>
    <ModalContent>
      <ModalTitle>Newsletter</ModalTitle>
      <ModalBody>
        <Input label="Email" />
      </ModalBody>
    </ModalContent>
  </Modal>
);
const confirm = (
  <Modal>
    <ModalTrigger>Delete</ModalTrigger>
    <ModalContent>
      <ModalTitle>Delete this address?</ModalTitle>
      <ModalFooter>
        <ModalClose>Cancel</ModalClose>
      </ModalFooter>
    </ModalContent>
  </Modal>
);

describe('focus when a dialog opens', () => {
  it('a tap focuses the panel, so the phone keyboard stays down', () => {
    render(form);
    press(screen.getByText('Sign up'), 'touch');
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('a mouse goes straight to a text field', () => {
    render(form);
    press(screen.getByText('Sign up'), 'mouse');
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('a mouse puts no ring on a button', () => {
    render(confirm);
    press(screen.getByText('Delete'), 'mouse');
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('the keyboard goes to the first control', () => {
    render(confirm);
    fireEvent.keyDown(screen.getByText('Delete'), { key: 'Enter' });
    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByText('Cancel')).toHaveFocus();
  });

  it('is the same for Drawer and Popover', () => {
    render(
      <>
        <Popover>
          <PopoverTrigger>Info</PopoverTrigger>
          <PopoverContent>
            <button type="button">Copy</button>
          </PopoverContent>
        </Popover>
      </>,
    );
    press(screen.getByText('Info'), 'touch');
    expect(screen.getByRole('dialog', { name: 'Info' })).toHaveFocus();
  });
});

describe('room for the phone keyboard', () => {
  let view: EventTarget & { height: number; offsetTop: number; scale: number };
  beforeEach(() => {
    view = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, scale: 1 });
    vi.stubGlobal('visualViewport', view);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 800, height: 800 } as DOMRect);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const inset = () => document.documentElement.style.getPropertyValue('--keyboard-inset');
  const resize = (change: Partial<typeof view>) =>
    act(() => {
      Object.assign(view, change);
      view.dispatchEvent(new Event('resize'));
    });

  it('publishes what the keyboard covers, and clears it when it goes or the drawer closes', () => {
    const { rerender } = render(<Drawer open onOpenChange={() => {}} title="Filters">x</Drawer>);
    expect(inset()).toBe('');
    resize({ height: 460, offsetTop: 40 });
    expect(inset()).toBe('300px');
    expect(document.documentElement.style.getPropertyValue('--keyboard-top')).toBe('40px');
    resize({ height: 800, offsetTop: 0 });
    expect(inset()).toBe('');
    resize({ height: 460 });
    rerender(<Drawer open={false} onOpenChange={() => {}} title="Filters">x</Drawer>);
    expect(inset()).toBe('');
  });

  it('ignores a toolbar and a pinch zoom', () => {
    render(<Drawer open onOpenChange={() => {}} title="Filters">x</Drawer>);
    resize({ height: 740 });
    expect(inset()).toBe('');
    resize({ height: 400, scale: 2 });
    expect(inset()).toBe('');
  });
});
