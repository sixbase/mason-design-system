/**
 * Parts that are easy to mix up. Each line finishes the sentence "use something
 * else when…", in plain words, and names the part to use instead.
 */
export const ALTERNATIVES: Record<string, Array<[when: string, id: string]>> = {
  // Text and labels
  typography: [['The shop’s staff write the text', 'rich-text'], ['It opens a section', 'section-heading']],
  'rich-text': [['You write the words in the page yourself', 'typography'], ['It is a question people may skip', 'accordion'], ['The table is wide, or can be sorted', 'table']],
  badge: [['People can remove it', 'tag'], ['It says whether a product is in stock', 'stock-indicator']],
  tag: [['It only labels something', 'badge'], ['It chooses a product’s options', 'variant-selector']],
  button: [['It adds a product to the bag', 'add-to-cart-button'], ['It switches between two views', 'segmented-control']],
  // Waiting
  spinner: [['You know the shape of what is coming', 'skeleton'], ['You know how much is left', 'progress-bar']],
  skeleton: [['The wait is inside a button or a small space', 'spinner']],
  'progress-bar': [['You can’t say how long it takes', 'spinner'], ['There are named steps', 'stepper']],
  // Choosing
  input: [['The answer is longer than a line', 'textarea'], ['It searches products', 'predictive-search'], ['It is a small number', 'quantity-selector']],
  textarea: [['One line is enough', 'input']],
  select: [['There are five choices or fewer', 'radio-group'], ['It picks a phone or a color to buy', 'variant-selector'], ['It does something, rather than choose', 'dropdown-menu']],
  'radio-group': [['There are more than five choices', 'select'], ['People may pick several', 'checkbox'], ['It switches a view straight away', 'segmented-control']],
  checkbox: [['It takes effect straight away', 'switch'], ['Only one can be right', 'radio-group']],
  switch: [['It waits for a Save button', 'checkbox'], ['Both sides have a name', 'segmented-control']],
  'segmented-control': [['Each choice has its own page of content', 'tabs'], ['There are more than five choices', 'select'], ['It is part of a form', 'radio-group']],
  slider: [['The exact number matters', 'quantity-selector']],
  'quantity-selector': [['The number can be in the hundreds', 'input'], ['A rough amount is enough', 'slider']],
  'color-picker': [['There is a size or a model to pick too', 'variant-selector']],
  'variant-selector': [['Color is the only choice', 'color-picker'], ['There are dozens of models', 'select']],
  // Layout
  container: [['It holds columns', 'layout-grid']],
  grid: [['The columns are different widths', 'layout-grid'], ['The row slides sideways', 'carousel']],
  'layout-grid': [['Every item is the same size', 'grid']],
  'section-heading': [['It is a title inside a card, a form or a policy', 'typography'], ['It sits beside a picture', 'feature-block']],
  card: [['It shows a product', 'product-card'], ['It gives a message', 'alert']],
  accordion: [['People compare the parts', 'tabs']],
  tabs: [['People read more than one part', 'accordion'], ['It changes how one list looks', 'segmented-control']],
  // Things that open
  modal: [['There is a lot to read or fill in', 'drawer'], ['It is one line of extra detail', 'popover'], ['Nothing has to be answered', 'toast']],
  drawer: [['It asks one short question', 'modal'], ['It is a list of actions', 'dropdown-menu']],
  popover: [['It only names a button', 'tooltip'], ['It is a list of actions', 'dropdown-menu'], ['It must be answered', 'modal']],
  tooltip: [['It matters on a phone, where nothing hovers', 'popover']],
  'dropdown-menu': [['It picks a value for a form', 'select'], ['It holds text or fields', 'popover']],
  // Messages
  toast: [['It must still be there a minute later', 'alert'], ['It needs an answer first', 'modal']],
  alert: [['It confirms something that just worked', 'toast'], ['The whole space is empty', 'empty-state'], ['It is news for every page', 'announcement-bar']],
  'empty-state': [['There is still something to show', 'alert']],
  'announcement-bar': [['It is about this page only', 'alert']],
  'stock-indicator': [['It is a label on a photo', 'badge']],
  // Selling
  'product-card': [['It is already in the bag', 'cart-line-item'], ['It isn’t a product', 'card']],
  carousel: [['People should see everything at once', 'grid'], ['They are photos of one product', 'image-gallery']],
  'image-gallery': [['Each picture is a different product', 'carousel']],
  'feature-block': [['There are three or more points to make', 'highlights']],
  highlights: [['There is one story to tell', 'feature-block']],
  // Reviews
  reviews: [['A few favorites are enough', 'review-wall'], ['Only the score matters, as on a product card', 'star-rating']],
  'review-wall': [['People want to read all of them', 'reviews'], ['There is only one', 'quote']],
  'star-rating': [['People will ask why', 'reviews']],
  quote: [['It is part of an article', 'rich-text'], ['There are several', 'review-wall']],
  pagination: [['The steps have names', 'stepper']],
  stepper: [['People can go to any page', 'pagination'], ['There are no steps, just an amount', 'progress-bar']],
};
