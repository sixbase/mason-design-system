import type { Meta, StoryObj } from '@storybook/react';
import { RichText } from './RichText';
import { WIDE } from '../story-fixtures';

const meta: Meta<typeof RichText> = {
  title: 'Components/RichText',
  component: RichText,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Long text the shop writes itself: policies, product descriptions and articles.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof RichText>;

export const Policy: Story = {
  name: 'A policy',
  render: () => (
    <RichText>
      <h2>Returns</h2>
      <p>
        If your case isn’t right, send it back within 30 days of delivery. We refund the full price to
        the card you paid with. <a href="#start">Start a return</a> whenever you’re ready.
      </p>
      <h3>What we need from you</h3>
      <ul>
        <li>Your order number, which starts with #MS.</li>
        <li>The case, in the condition it arrived.</li>
        <li>
          A photo, if something is wrong:
          <ul>
            <li>the front</li>
            <li>the damage, up close</li>
          </ul>
        </li>
      </ul>
      <h3>What happens next</h3>
      <ol>
        <li>We email you a prepaid label.</li>
        <li>You drop the parcel at any post office.</li>
        <li>Your refund arrives 3 to 5 days after we get it.</li>
      </ol>
      <h2>Warranty</h2>
      <p>
        Every case is covered for <strong>one year</strong> against faults in the weave, the magnets and
        the finish. Scratches from daily use aren’t faults.
      </p>
    </RichText>
  ),
};

export const Article: Story = {
  name: 'An article, with a photo and a quote',
  render: () => (
    <RichText as="article">
      <p>
        Aramid is the fiber in body armor. We weave it at 1500D, a thread fine enough to show the pattern
        and dense enough to hold its shape at 0.90 mm.
      </p>
      <figure>
        <img src={WIDE.weave.src} alt="Close-up of the black aramid weave" />
        <figcaption>The pattern is the material itself, so it can’t rub off.</figcaption>
      </figure>
      <p>Most cases protect by being thick. This one protects by being hard to break.</p>
      <blockquote>
        <p>I forgot I had a case on, until I dropped it.</p>
        <cite>Maya, Portland</cite>
      </blockquote>
      <hr />
      <p>
        <small>First published in the Journal, March 2026.</small>
      </p>
    </RichText>
  ),
};

/** The cells wrap to fit the screen, so a phone never has to scroll sideways. */
export const WithTable: Story = {
  name: 'With a table',
  render: () => (
    <RichText>
      <h2>Shipping times</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Arrives in</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Standard</th>
            <td>3 to 5 business days</td>
            <td>Free over $50</td>
          </tr>
          <tr>
            <th scope="row">Express</th>
            <td>1 to 2 business days</td>
            <td>$9.99</td>
          </tr>
          <tr>
            <th scope="row">Overnight</th>
            <td>Next business day</td>
            <td>$25.00</td>
          </tr>
        </tbody>
      </table>
      <p>Orders placed after 2 pm Pacific leave the next day.</p>
    </RichText>
  ),
};

/** Exactly what a store’s text editor saves, stray empty lines and all. */
export const FromEditor: Story = {
  name: 'Straight from the store’s editor',
  render: () => (
    <RichText
      dangerouslySetInnerHTML={{
        __html:
          '<p>For people who want their iPhone protected, not padded.</p><p></p><h3>In the box</h3><ul><li>The case</li><li>A cloth to keep it clean</li></ul><p></p><p>Questions? Write to <a href="mailto:hello@example.com">hello@example.com</a>.</p>',
      }}
    />
  ),
};
