import { useState } from 'react';
import { AnnouncementBar, Button } from '@ds/components';
import { Preview } from './Preview';

export function AnnouncementBarDefault() {
  return (
    <Preview stack flush>
      <AnnouncementBar>Free shipping on orders over $50.</AnnouncementBar>
    </Preview>
  );
}

export function AnnouncementBarWithLink() {
  return (
    <Preview stack flush>
      <AnnouncementBar href="#">
        Summer sale — see everything at 20% off.
      </AnnouncementBar>
    </Preview>
  );
}

export function AnnouncementBarDismissible() {
  const [visible, setVisible] = useState(true);

  return (
    <Preview stack flush>
      {visible ? (
        <AnnouncementBar dismissible onDismiss={() => setVisible(false)}>
          Free returns within 30 days of purchase.
        </AnnouncementBar>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
          Show announcement again
        </Button>
      )}
    </Preview>
  );
}

export function AnnouncementBarDismissibleWithLink() {
  const [visible, setVisible] = useState(true);

  return (
    <Preview stack flush>
      {visible ? (
        <AnnouncementBar
          href="#"
          dismissible
          onDismiss={() => setVisible(false)}
        >
          New arrivals just dropped — explore the collection.
        </AnnouncementBar>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => setVisible(true)}>
          Show announcement again
        </Button>
      )}
    </Preview>
  );
}
