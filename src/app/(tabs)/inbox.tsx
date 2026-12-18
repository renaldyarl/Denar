import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button, IconButton } from '@/components/button';
import { Icon } from '@/components/icon';
import { ListRow, RowLeading } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import { formatTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { sampleInbox, sampleListener, type SampleInboxItem } from '@/mocks/sample-data';
import { colors, radius } from '@/theme';

type Filter = 'all' | 'drafts' | 'review';

const filterOptions: { value: Filter; label: string }[] = [
  { value: 'all', label: copy.inbox.filters.all },
  { value: 'drafts', label: copy.inbox.filters.drafts },
  { value: 'review', label: copy.inbox.filters.review },
];

/** "GoPay" → "GP", "SeaBank" → "SB". */
function appInitials(app: string): string {
  const capitals = app.replace(/[^A-Z]/g, '');
  return (capitals.length >= 2 ? capitals : app).slice(0, 2).toUpperCase();
}

export default function InboxScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const draftCount = sampleInbox.filter((item) => item.kind !== 'needsReview').length;
  const items = sampleInbox.filter(
    (item) => filter === 'all' || (filter === 'review') === (item.kind === 'needsReview'),
  );

  return (
    <Screen withTabBar contentStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <View style={styles.titleRow}>
            <ThemedText type="title" accessibilityRole="header">
              {copy.inbox.title}
            </ThemedText>
            <Badge label={copy.inbox.draftCount(draftCount)} />
          </View>
          <View style={styles.listener}>
            <View style={styles.listenerDot} />
            <ThemedText type="caption" tone="heading">
              {copy.inbox.listenerActive(sampleListener.appCount)}
            </ThemedText>
          </View>
        </View>
        <IconButton icon="sliders" accessibilityLabel={copy.inbox.settings} />
      </View>

      <SegmentedControl
        options={filterOptions}
        value={filter}
        onChange={setFilter}
        accessibilityLabel={copy.inbox.filterLabel}
      />

      {items.map((item) => (
        <InboxCard key={item.id} item={item} />
      ))}
    </Screen>
  );
}

function InboxCard({ item }: { item: SampleInboxItem }) {
  switch (item.kind) {
    case 'draft':
      return (
        <ThemedView surface="glass" style={styles.card}>
          <ListRow
            leading={
              <RowLeading size={42}>
                <ThemedText type="caption" weight="extrabold">
                  {appInitials(item.app)}
                </ThemedText>
              </RowLeading>
            }
            title={item.merchant}
            subtitle={[item.app, item.postedAt && formatTime(item.postedAt), item.category]
              .filter(Boolean)
              .join(' · ')}
            trailing={
              <ThemedText type="heading" weight="extrabold">
                {formatMoney(item.amount)}
              </ThemedText>
            }
          />
          <View style={styles.actions}>
            <Button label={copy.inbox.save} weight="bold" style={styles.flex} />
            <Button label={copy.inbox.edit} variant="field" style={styles.edit} />
            <Button label={copy.inbox.ignore} variant="ghost" style={styles.ignore} />
          </View>
        </ThemedView>
      );
    case 'transferPair':
      return (
        <ThemedView surface="ink" style={[styles.card, styles.pairCard]}>
          <View style={styles.pairTitle}>
            <Icon name="link" size={18} color={colors.onInk} />
            <ThemedText type="body" tone="inverse">
              {copy.inbox.pairTitle(item.legs.length)}
            </ThemedText>
          </View>
          <View style={styles.legs}>
            {item.legs.map((leg) => (
              <View key={`${leg.app}-${leg.direction}`} style={styles.leg}>
                <ThemedText type="caption" tone="inverseSecondary">
                  {`${leg.app} · ${copy.inbox.direction[leg.direction]} · ${formatTime(leg.postedAt)}`}
                </ThemedText>
                <ThemedText type="caption" weight="bold" tone="inverse">
                  {formatMoney(leg.amount)}
                </ThemedText>
              </View>
            ))}
          </View>
          <View style={[styles.actions, styles.pairActions]}>
            <Button
              label={copy.inbox.mergeTransfer}
              variant="chrome"
              weight="bold"
              style={styles.flex}
            />
            <Button label={copy.inbox.split} variant="outlineOnInk" />
          </View>
        </ThemedView>
      );
    case 'needsReview':
      return (
        <ThemedView surface="glass" style={styles.card}>
          <ListRow
            leading={
              <RowLeading size={42} alert>
                <ThemedText type="caption" weight="extrabold" tone="alert">
                  {appInitials(item.app)}
                </ThemedText>
              </RowLeading>
            }
            title={copy.inbox.unreadable}
            subtitle={
              <>
                {`${item.app} · `}
                <ThemedText type="small" weight="bold" tone="alert">
                  {copy.inbox.needsReview}
                </ThemedText>
              </>
            }
            trailing={<Button label={copy.inbox.fillManually} variant="field" size="sm" />}
          />
        </ThemedView>
      );
  }
}

const styles = StyleSheet.create({
  content: {
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listener: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  listenerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.ink,
    boxShadow: '0 0 0 4px rgba(0, 0, 0, 0.08)',
  },
  card: {
    borderRadius: radius.panel,
    padding: 14,
  },
  pairCard: {
    padding: 16,
  },
  flex: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  edit: {
    paddingHorizontal: 18,
  },
  ignore: {
    paddingHorizontal: 12,
  },
  pairTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legs: {
    gap: 6,
    marginTop: 10,
  },
  leg: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pairActions: {
    marginTop: 14,
  },
});
