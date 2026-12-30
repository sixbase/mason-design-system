import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnnouncementBar } from '../announcement-bar';
import { Drawer } from '../drawer';
import { Modal, ModalContent, ModalTitle } from '../modal';

/* The browser's own bar takes the color of what touches the top of the screen
   (playbook 09, "The top edge"). jsdom has no layout, so the observers and
   sizes are played by hand. */

type Watch = { cb: IntersectionObserverCallback; el?: Element };
let watches: Watch[] = [];

const move = (el: Element, isIntersecting: boolean) =>
  act(() => {
    watches
      .filter((w) => w.el === el)
      .forEach((w) => w.cb([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver));
  });

const tags = () => [...document.head.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
const strip = (host: Element) => host.querySelector<HTMLElement>('.ds-browser-edge')!;
const screenIs = (width: number, height: number) =>
  vi.stubGlobal('screen', { width, height });

beforeEach(() => {
  watches = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      watch: Watch;
      constructor(cb: IntersectionObserverCallback) {
        this.watch = { cb };
        watches.push(this.watch);
      }
      observe(el: Element) {
        this.watch.el = el;
      }
      disconnect() {
        watches = watches.filter((w) => w !== this.watch);
      }
    },
  );
  screenIs(390, 844);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: window.innerWidth } as DOMRect);
  document.head.innerHTML = '<meta name="theme-color" content="#faf9f7">';
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.head.innerHTML = '';
  document.documentElement.className = '';
});

const bar = () => screen.getByRole('region', { name: 'Store announcement' });

describe('BrowserEdge', () => {
  it('puts the announcement bar’s color ahead of the page’s own while it is at the top', () => {
    render(<AnnouncementBar style={{ backgroundColor: 'rgb(53, 47, 43)' }}>Free shipping</AnnouncementBar>);
    move(bar(), true);
    expect(tags().map((t) => t.content)).toEqual(['rgb(53, 47, 43)', '#faf9f7']);
    expect(strip(bar()).hidden).toBe(false);
  });

  it('lets go when the bar scrolls away, and takes it back at the top', () => {
    render(<AnnouncementBar>Free shipping</AnnouncementBar>);
    move(bar(), true);
    move(bar(), false);
    expect(tags().map((t) => t.content)).toEqual(['#faf9f7']);
    expect(strip(bar()).hidden).toBe(true); // Safari keeps the color of a strip it can still see
    move(bar(), true);
    expect(tags()).toHaveLength(2);
    expect(strip(bar()).hidden).toBe(false);
  });

  it('keeps the strip on iPad and Mac, where Safari reads it once per page', () => {
    screenIs(1440, 900);
    render(<AnnouncementBar>Free shipping</AnnouncementBar>);
    move(bar(), true);
    move(bar(), false);
    expect(strip(bar()).hidden).toBe(false);
  });

  describe('when Safari looks (once, each time a strip appears)', () => {
    /** Counts the times the strip is taken out and put back. */
    const looks = (host: Element) => {
      const spy = vi.spyOn(strip(host), 'hidden', 'set');
      return () => spy.mock.calls.filter(([hidden]) => hidden === true).length;
    };
    const scrollTo = (y: number) => {
      vi.stubGlobal('scrollY', y);
      window.dispatchEvent(new Event('scroll'));
    };

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('gets a second look once a slow scroll back to the top is still', () => {
      render(<AnnouncementBar>Free shipping</AnnouncementBar>);
      move(bar(), true);
      const count = looks(bar());
      for (const y of [30, 20, 10, 0]) {
        scrollTo(y);
        vi.advanceTimersByTime(50);
      }
      expect(count()).toBe(0); // still moving: a look could miss
      vi.advanceTimersByTime(200);
      expect(count()).toBe(1);
      expect(strip(bar()).hidden).toBe(false);
    });

    it('waits out a pull past the top, where Safari does not look', () => {
      render(<AnnouncementBar>Free shipping</AnnouncementBar>);
      move(bar(), true);
      const count = looks(bar());
      scrollTo(-40);
      vi.advanceTimersByTime(500);
      expect(count()).toBe(0);
      scrollTo(0);
      vi.advanceTimersByTime(500);
      expect(count()).toBe(1);
    });

    it('gets a second look once a panel has finished sliding in', () => {
      render(
        <Drawer open onOpenChange={() => {}} title="Menu">
          Links
        </Drawer>,
      );
      const panel = screen.getByRole('dialog');
      move(panel, true);
      const count = looks(panel);
      panel.dispatchEvent(new Event('animationend', { bubbles: true }));
      vi.advanceTimersByTime(500);
      expect(count()).toBe(1);
    });

    it('is left alone on iPad and Mac, and once the bar has scrolled away', () => {
      render(<AnnouncementBar>Free shipping</AnnouncementBar>);
      move(bar(), true);
      move(bar(), false);
      const count = looks(bar());
      scrollTo(300);
      vi.advanceTimersByTime(500);
      screenIs(1440, 900);
      move(bar(), true);
      scrollTo(0);
      vi.advanceTimersByTime(500);
      expect(count()).toBe(0);
    });

    it('shows the strip last, so nothing measures it into place while the page moves', () => {
      render(<AnnouncementBar>Free shipping</AnnouncementBar>);
      const order: string[] = [];
      vi.spyOn(strip(bar()), 'hidden', 'set').mockImplementation(() => void order.push('strip'));
      vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(() => {
        order.push('measure');
        return { width: window.innerWidth } as DOMRect;
      });
      move(bar(), true);
      expect(order).toEqual(['measure', 'strip']);
    });
  });

  it('goes with the bar when it is dismissed', async () => {
    const { container } = render(<AnnouncementBar dismissible>Free shipping</AnnouncementBar>);
    move(bar(), true);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss announcement' }));
    expect(tags().map((t) => t.content)).toEqual(['#faf9f7']);
    expect(container.querySelector('.ds-browser-edge')).toBeNull();
    expect(watches).toHaveLength(0);
  });

  it('follows a switch between light and dark', async () => {
    render(<AnnouncementBar style={{ backgroundColor: 'rgb(1, 1, 1)' }}>Free shipping</AnnouncementBar>);
    move(bar(), true);
    bar().style.backgroundColor = 'rgb(2, 2, 2)';
    document.documentElement.classList.add('dark');
    await vi.waitFor(() => expect(tags()[0]!.content).toBe('rgb(2, 2, 2)'));
    expect(strip(bar()).hidden).toBe(false);
  });

  it('leaves the browser alone when the bar is only part of the width', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 200 } as DOMRect);
    render(<AnnouncementBar>Free shipping</AnnouncementBar>);
    move(bar(), true);
    expect(tags()).toHaveLength(1);
  });

  it('gives a full-screen drawer the edge over the bar behind it', () => {
    const page = (open: boolean) => (
      <>
        <AnnouncementBar style={{ backgroundColor: 'rgb(1, 1, 1)' }}>Free shipping</AnnouncementBar>
        <Drawer open={open} onOpenChange={() => {}} title="Menu">
          Links
        </Drawer>
      </>
    );
    const { rerender } = render(page(false));
    move(bar(), true);
    rerender(page(true));
    const panel = screen.getByRole('dialog');
    panel.style.backgroundColor = 'rgb(255, 255, 255)';
    move(panel, true);
    expect(tags()[0]!.content).toBe('rgb(255, 255, 255)');
    rerender(page(false));
    expect(tags()[0]!.content).toBe('rgb(1, 1, 1)');
  });

  it('is in a modal only when that modal can fill the screen', () => {
    const modal = (full: boolean) => (
      <Modal open>
        <ModalContent fullScreenOnMobile={full} aria-describedby={undefined}>
          <ModalTitle>Size guide</ModalTitle>
        </ModalContent>
      </Modal>
    );
    const { rerender } = render(modal(false));
    expect(strip(screen.getByRole('dialog'))).toBeNull();
    rerender(modal(true));
    expect(strip(screen.getByRole('dialog'))).toBe(screen.getByRole('dialog').firstElementChild);
  });

  it('meets what Safari asks of the strip, and is never seen or pressed', () => {
    const css = readFileSync(resolve(__dirname, 'browser-edge.css'), 'utf8');
    expect(css).toMatch(/position: sticky/);
    expect(css).toMatch(/height: var\(--spacing-3\)/); // 12px; 10px or less is ignored
    expect(css).toMatch(/background-color: inherit/);
    expect(css).toMatch(/background-clip: text/);
    expect(css).toMatch(/pointer-events: none/);
    render(<AnnouncementBar>Free shipping</AnnouncementBar>);
    expect(strip(bar())).toHaveAttribute('aria-hidden', 'true');
  });
});
