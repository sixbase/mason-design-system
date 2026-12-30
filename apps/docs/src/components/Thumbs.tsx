import type { ReactNode } from 'react';
import * as DS from '@ds/components';
import { FEATURES, PHOTOS, PRODUCTS, WIDE } from '../../../../packages/components/src/story-fixtures';
import type { Page } from '../lib/site';

/* One small, real specimen per component for the overview. Nothing here is
   interactive: the whole picture is inert and the tile's link covers it. */

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const case_ = PRODUCTS.pro.image;
const logo = `${base}/mason-supply-co-logo.svg`;
const none = () => {};
const colors = [
  { value: 'black', label: 'Black', color: 'var(--color-stone-900)' },
  { value: 'stone', label: 'Stone', color: 'var(--color-stone-400)' },
  { value: 'sage', label: 'Sage', color: 'var(--color-sage-500)' },
  { value: 'slate', label: 'Slate', color: 'var(--color-slate-500)' },
];

const Bars = ({ n, tall }: { n: number; tall?: boolean }) => (
  <div className={tall ? 'thumb-bars thumb-bars--tall' : 'thumb-bars'}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>
);
const Sheet = ({ title, children }: { title: string; children?: ReactNode }) => (
  <DS.Card>
    <DS.CardBody>
      <div className="ds-gallery-stack">
        <DS.Text weight="semibold">{title}</DS.Text>
        {children}
      </div>
    </DS.CardBody>
  </DS.Card>
);

const THUMBS: Record<string, ReactNode> = {
  typography: <DS.Heading as="h3" size="4xl">Aa</DS.Heading>,
  button: <DS.Button>Add to Bag</DS.Button>,
  badge: <><DS.Badge variant="success">In stock</DS.Badge><DS.Badge variant="destructive">Sale</DS.Badge><DS.Badge>New</DS.Badge></>,
  tag: <><DS.Tag>Aramid</DS.Tag><DS.Tag variant="outline">iPhone 18</DS.Tag></>,
  avatar: <><DS.Avatar name="Ada Lovelace" /><DS.Avatar name="Grace Hopper" /><DS.Avatar name="Mary Jackson" /></>,
  icon: <><DS.Search size="lg" /><DS.ShoppingBag size="lg" /><DS.Heart size="lg" /><DS.Menu size="lg" /></>,
  divider: <div className="thumb--fill"><DS.Divider label="or" /></div>,
  spinner: <DS.Spinner size="lg" />,
  skeleton: <div className="thumb--fill"><DS.Skeleton variant="text" lines={3} /></div>,
  input: <DS.Input label="Email" defaultValue="maya@example.com" />,
  textarea: <DS.Textarea label="Order notes" placeholder="Gate code, delivery details" />,
  select: <div className="thumb--fill"><DS.Select label="Sort by" placeholder="Featured"><DS.SelectItem value="a">Featured</DS.SelectItem></DS.Select></div>,
  checkbox: <div className="ds-gallery-stack"><DS.Checkbox label="Gift wrap" defaultChecked /><DS.Checkbox label="Remember me" /></div>,
  'radio-group': <DS.RadioGroup label="Shipping" defaultValue="a"><DS.RadioGroupItem value="a" label="Standard" /><DS.RadioGroupItem value="b" label="Express" /></DS.RadioGroup>,
  switch: <DS.Switch label="Order updates" defaultChecked />,
  slider: <div className="thumb--fill"><DS.Slider label="Gift card" min={25} max={200} defaultValue={[110]} showValue formatValue={(v) => `$${v}`} /></div>,
  'segmented-control': <DS.SegmentedControl aria-label="View" defaultValue="a"><DS.SegmentedControlItem value="a">Grid</DS.SegmentedControlItem><DS.SegmentedControlItem value="b">List</DS.SegmentedControlItem></DS.SegmentedControl>,
  'quantity-selector': <DS.QuantitySelector value={2} onChange={none} />,
  'color-picker': <DS.ColorPicker options={colors} value="black" />,
  'variant-selector': <DS.VariantSelector options={[{ name: 'Model', type: 'button', values: ['17 Pro', '18 Pro'].map((v) => ({ value: v, label: v, available: true })) }]} selectedValues={{ Model: '18 Pro' }} onValueChange={none} />,
  container: <div className="thumb-frame"><Bars n={1} tall /></div>,
  grid: <Bars n={4} tall />,
  'layout-grid': <div className="thumb-golden"><i /><i /></div>,
  card: <Sheet title="Card"><DS.Text size="sm">Groups things that belong together.</DS.Text></Sheet>,
  accordion: <div className="thumb--fill"><DS.Accordion type="single">{['Shipping', 'Returns', 'Warranty'].map((t) => <DS.AccordionItem key={t} value={t}><DS.AccordionTrigger>{t}</DS.AccordionTrigger></DS.AccordionItem>)}</DS.Accordion></div>,
  tabs: <DS.Tabs defaultValue="a"><DS.TabsList><DS.TabsTrigger value="a">Details</DS.TabsTrigger><DS.TabsTrigger value="b">Specs</DS.TabsTrigger><DS.TabsTrigger value="c">Care</DS.TabsTrigger></DS.TabsList></DS.Tabs>,
  table: <DS.Table aria-label="Specs"><DS.TableBody>{[['Weight', '22 g'], ['Thickness', '0.90 mm'], ['Material', 'Aramid']].map(([a, b]) => <DS.TableRow key={a}><DS.TableCell>{a}</DS.TableCell><DS.TableCell>{b}</DS.TableCell></DS.TableRow>)}</DS.TableBody></DS.Table>,
  modal: <Sheet title="Remove item?"><div className="ds-gallery-row"><DS.Button size="sm">Remove</DS.Button><DS.Button size="sm" variant="secondary">Keep</DS.Button></div></Sheet>,
  drawer: <div className="thumb-frame thumb-frame--drawer"><i /></div>,
  popover: <Sheet title="Which iPhone?"><DS.Text size="sm">Opens beside its button.</DS.Text></Sheet>,
  tooltip: <span className="thumb-tip">Save for later</span>,
  'dropdown-menu': <DS.Card><div className="thumb-menu"><span>Edit</span><span>Duplicate</span><span>Archive</span></div></DS.Card>,
  toast: <DS.Card><div className="thumb-toast"><DS.Check size="sm" /><DS.Text size="sm" weight="medium">Added to your bag</DS.Text></div></DS.Card>,
  'cookie-consent': <Sheet title="Cookies"><div className="ds-gallery-row"><DS.Button size="sm">Accept</DS.Button><DS.Button size="sm" variant="secondary">Reject</DS.Button></div></Sheet>,
  alert: <DS.Alert variant="success" title="Back in stock">Matte Black is available again.</DS.Alert>,
  'empty-state': <DS.EmptyState compact headingLevel="h4" icon={<DS.ShoppingBag />} heading="Your bag is empty" />,
  'progress-bar': <div className="thumb--fill"><DS.ProgressBar value={62} label="Checkout" showValue /></div>,
  'stock-indicator': <div className="ds-gallery-stack"><DS.StockIndicator status="in-stock" /><DS.StockIndicator status="low-stock" /></div>,
  // The real one shows dashes until the page's script runs
  countdown: (
    <span className="ds-countdown ds-countdown--md">
      <span className="ds-countdown__display">
        {[['02', 'hrs'], ['14', 'mins'], ['36', 'secs']].map(([value, unit]) => (
          <span key={unit} className="ds-countdown__segment">
            <span className="ds-countdown__value">{value}</span>
            <span className="ds-countdown__label">{unit}</span>
          </span>
        ))}
      </span>
    </span>
  ),
  'product-card': <div className="thumb-product"><DS.ProductCard name="Aramid Fiber Case" price={6999} image={case_} fluid /></div>,
  'price-display': <DS.PriceDisplay price="$75.00" comparePrice="$150.00" />,
  'star-rating': <DS.StarRating rating={4.5} reviewCount={128} />,
  'add-to-cart-button': <DS.AddToCartButton status="success" />,
  'sticky-add-to-cart': <div className="thumb-frame thumb-frame--bar"><i><DS.Button size="sm">Add to Bag</DS.Button></i></div>,
  'cart-line-item': <div className="thumb-line"><img src={case_} alt="" /><DS.Text size="sm" weight="medium">Aramid Fiber Case</DS.Text><DS.QuantitySelector value={1} onChange={none} size="sm" /></div>,
  'cart-drawer': <div className="thumb-frame thumb-frame--drawer"><i><DS.ShoppingBag size="sm" /></i></div>,
  'collection-filters': <div className="ds-gallery-stack"><DS.Checkbox label="In stock" defaultChecked /><DS.Checkbox label="On sale" /><DS.Checkbox label="New" /></div>,
  'image-gallery': <div className="thumb-photos"><img src={PHOTOS[0]!.src} alt="" /><span>{PHOTOS.slice(1).map((p) => <img key={p.src} src={p.src} alt="" />)}</span></div>,
  carousel: <Bars n={3} tall />,
  'feature-block': <div className="thumb-golden"><img src={WIDE.weave.src} alt="" /><DS.Skeleton variant="text" lines={3} animate={false} /></div>,
  highlights: <div className="thumb-photos thumb-photos--row">{FEATURES.slice(0, 3).map((f) => <img key={f.title} src={f.tall.src} alt="" />)}</div>,
  'predictive-search': <DS.Input type="search" aria-label="Search" defaultValue="iphone 18" leadingAdornment={<DS.Search size="sm" />} />,
  header: <div className="thumb-header"><img src={logo} alt="" className="logo" /><span><DS.Search size="sm" /><DS.ShoppingBag size="sm" /></span></div>,
  footer: <div className="thumb-columns"><DS.Skeleton variant="text" lines={4} animate={false} /><DS.Skeleton variant="text" lines={4} animate={false} /><DS.Skeleton variant="text" lines={4} animate={false} /></div>,
  'announcement-bar': <div className="thumb--fill"><DS.AnnouncementBar>Free US shipping over $50</DS.AnnouncementBar></div>,
  breadcrumb: <DS.Breadcrumb items={[{ label: 'Home', href: '#' }, { label: 'Cases', href: '#' }, { label: 'Aramid' }]} />,
  pagination: <div className="thumb-pages"><span>1</span><b>2</b><span>3</span><span>4</span></div>,
  stepper: <div className="thumb--fill"><DS.Stepper activeStep={1} label="Checkout"><DS.Step label="Cart" /><DS.Step label="Ship" /><DS.Step label="Pay" /></DS.Stepper></div>,
  'skip-link': <DS.Button variant="secondary" size="sm">Skip to content</DS.Button>,
  colors: <div className="thumb-ramp">{[100, 200, 400, 600, 800, 950].map((s) => <i key={s} style={{ background: `var(--color-stone-${s})` }} />)}</div>,
  spacing: <div className="thumb-shapes"><i /><i /><i /><i /></div>,
  layout: <Bars n={12} tall />,
};
THUMBS.foundationType = <div className="thumb-type"><b>Aa</b><span>Aa</span><em>Aa</em></div>;

export function Gallery({ groups }: { groups: Array<{ name: string; pages: Page[] }> }) {
  return groups.map((group) => (
    <section key={group.name} className="gallery" id={group.name.toLowerCase()}>
      <DS.Heading as="h2" size="xl">{group.name}</DS.Heading>
      <ul className="tiles">
        {group.pages.map((page) => (
          <li key={page.href} className="tile">
            <div className="tile__stage" inert="" aria-hidden="true">
              {THUMBS[page.group === 'Foundations' && page.id === 'typography' ? 'foundationType' : page.id]}
            </div>
            <a href={page.href} className="tile__link">{page.label}</a>
          </li>
        ))}
      </ul>
    </section>
  ));
}
