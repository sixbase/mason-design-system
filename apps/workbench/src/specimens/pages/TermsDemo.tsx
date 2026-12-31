import { Breadcrumb, Heading, RichText, Text } from '@ds/components';
import './TermsDemo.css';

export function TermsDemo({ basePath = '' }: { basePath?: string }) {
  return (
    <div>
      <Breadcrumb
        items={[
          { label: 'Home', href: `${basePath}/examples/homepage` },
          { label: 'Terms & Conditions' },
        ]}
      />

      <div className="wb-terms">
        <div className="wb-terms__header">
          <Heading as="h1" size="2xl" display>Terms &amp; Conditions</Heading>
          <Text size="sm" muted>Last updated: March 15, 2026</Text>
        </div>

        <RichText>
          <h2>1. General Terms</h2>
          <p>
            By accessing and placing an order with Mason Supply Co., you confirm that you
            are in agreement with and bound by the terms of service contained in the Terms
            &amp; Conditions outlined below. These terms apply to the entire website and any
            email or other type of communication between you and Mason Supply Co.
          </p>
          <p>
            Under no circumstances shall the Mason Supply Co. team be liable for any direct,
            indirect, special, incidental, or consequential damages, including but not limited
            to loss of data or profit, arising out of the use, or the inability to use, the
            materials on this site, even if the Mason Supply Co. team or an authorized
            representative has been advised of the possibility of such damages.
          </p>

          <h2>2. Products &amp; Services</h2>
          <p>
            All products and services are subject to availability. We reserve the right to
            discontinue any product at any time. Prices for our products are subject to change
            without notice. We shall not be liable to you or to any third-party for any
            modification, price change, suspension, or discontinuance of a product.
          </p>
          <h3>2.1 Product Descriptions</h3>
          <p>
            We have made every effort to display as accurately as possible the colors and
            images of our products that appear at the store. We cannot guarantee that your
            computer monitor&rsquo;s display of any color will be accurate. We do not warrant
            that the quality of any products, services, information, or other material
            purchased or obtained by you will meet your expectations.
          </p>
          <h3>2.2 Pricing</h3>
          <p>
            All prices are listed in USD unless otherwise stated. Prices are inclusive of
            applicable taxes where required by law. Shipping costs are calculated at checkout
            based on your delivery address and chosen shipping method.
          </p>

          <h2>3. Shipping &amp; Delivery</h2>
          <p>
            We offer the following shipping options for domestic orders:
          </p>
          <ul>
            <li>Standard Shipping (3&ndash;5 business days): Free on orders over $50</li>
            <li>Express Shipping (1&ndash;2 business days): $12.00</li>
            <li>Overnight Shipping (next business day): $25.00</li>
          </ul>
          <p>
            International shipping is available to select countries. Delivery times vary
            by destination. Import duties and taxes may apply and are the responsibility
            of the customer.
          </p>

          <h2>4. Returns &amp; Refunds</h2>
          <p>
            We accept returns within 30 days of delivery for unused items in their original
            packaging. To initiate a return, please contact our support team with your order
            number and reason for return.
          </p>
          <p>
            Refunds will be processed to the original payment method within 5&ndash;10 business
            days of receiving the returned item. Shipping costs are non-refundable unless the
            return is due to our error.
          </p>
          <h3>4.1 Exceptions</h3>
          <p>
            The following items cannot be returned:
          </p>
          <ul>
            <li>Items marked as final sale</li>
            <li>Personalized or custom-made products</li>
            <li>Gift cards</li>
            <li>Items showing signs of wear or damage not caused during shipping</li>
          </ul>

          <h2>5. Privacy Policy</h2>
          <p>
            Your privacy is important to us. We collect and use your personal information only
            as described in this section. We collect information you provide directly to us,
            such as when you create an account, place an order, sign up for our newsletter, or
            contact us for support.
          </p>
          <p>
            We do not sell your personal information to third parties. We may share your
            information with service providers who assist us in operating our website,
            conducting our business, or serving you, provided that those parties agree to keep
            this information confidential.
          </p>

          <h2>6. Intellectual Property</h2>
          <p>
            All content on this website, including but not limited to text, graphics, logos,
            images, and software, is the property of Mason Supply Co. and is protected by
            applicable copyright and trademark laws. You may not reproduce, distribute,
            modify, or create derivative works of any material on this site without our
            express written consent.
          </p>

          <h2>7. Contact Information</h2>
          <p>
            If you have any questions about these Terms &amp; Conditions, please contact us at:
          </p>
          <p>
            Mason Supply Co.<br />
            123 Artisan Way, Portland, OR 97201<br />
            Email: <a href="mailto:support@masonsupply.co">support@masonsupply.co</a><br />
            Phone: (503) 555-0142
          </p>
        </RichText>
      </div>
    </div>
  );
}
