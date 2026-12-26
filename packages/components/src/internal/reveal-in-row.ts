/**
 * Scrolls `item` into view inside `row`, clear of the row's faded edges (its
 * scroll-padding). Moves only the row; scrollIntoView would move the page too.
 */
export function revealInRow(row: HTMLElement, item: HTMLElement) {
  const box = row.getBoundingClientRect();
  const it = item.getBoundingClientRect();
  const style = getComputedStyle(row);
  const x = parseFloat(style.scrollPaddingLeft) || 0;
  const y = parseFloat(style.scrollPaddingTop) || 0;
  if (it.left < box.left + x) row.scrollLeft -= box.left + x - it.left;
  else if (it.right > box.right - x) row.scrollLeft += it.right - box.right + x;
  if (it.top < box.top + y) row.scrollTop -= box.top + y - it.top;
  else if (it.bottom > box.bottom - y) row.scrollTop += it.bottom - box.bottom + y;
}
