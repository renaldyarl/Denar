import { Link } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { copy } from '@/copy/id';
import { sampleInbox } from '@/mocks/sample-data';
import { colors, gradients, radius, shadows, surfaces, tabBar } from '@/theme';

const inboxDrafts = sampleInbox.filter((item) => item.kind !== 'needsReview').length;

/** Bottom navigation: a floating pill with the silver "+" (Catat) in the centre. */
export default function AppTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs style={styles.fill}>
      <TabSlot style={styles.fill} />
      <View pointerEvents="none" style={[styles.fade, { height: 150 + insets.bottom }]} />
      <TabList
        accessibilityLabel={copy.nav.label}
        style={[styles.pill, { bottom: tabBar.bottom + insets.bottom }]}>
        <TabTrigger name="index" href="/" asChild>
          <NavButton icon="home" label={copy.nav.beranda} />
        </TabTrigger>
        <TabTrigger name="kalender" href="/kalender" asChild>
          <NavButton icon="calendar" label={copy.nav.kalender} />
        </TabTrigger>
        <Link href="/catat" asChild>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={copy.nav.catat}
            scaleTo={0.9}
            style={styles.catat}>
            <Icon name="plus" size={26} strokeWidth={2.4} />
          </PressableScale>
        </Link>
        <TabTrigger name="inbox" href="/inbox" asChild>
          <NavButton icon="inbox" label={copy.nav.inbox(inboxDrafts)} count={inboxDrafts} />
        </TabTrigger>
        <TabTrigger name="akun" href="/akun" asChild>
          <NavButton icon="user" label={copy.nav.akun} />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

type NavButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
  icon: IconName;
  label: string;
  count?: number;
};

function NavButton({ icon, label, count = 0, isFocused = false, ...rest }: NavButtonProps) {
  return (
    <PressableScale
      {...rest}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      scaleTo={0.9}
      style={[styles.navButton, isFocused && styles.navButtonActive]}
      pressedStyle={!isFocused && styles.navButtonPressed}>
      <Icon
        name={icon}
        size={22}
        color={isFocused ? colors.text : colors.textTertiary}
        strokeWidth={isFocused ? 2.2 : 2}
        filled={isFocused && icon === 'home'}
      />
      {count > 0 && (
        <View style={styles.count}>
          <ThemedText type="small" weight="bold" tone="inverse" style={styles.countText}>
            {count}
          </ThemedText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: gradients.bottomFade,
  },
  pill: {
    position: 'absolute',
    left: tabBar.side,
    right: tabBar.side,
    height: tabBar.height,
    borderRadius: tabBar.height / 2,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundImage: gradients.navPill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    boxShadow: shadows.navPill,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonActive: {
    backgroundColor: colors.field,
    boxShadow: shadows.raised,
  },
  catat: {
    ...surfaces.chrome,
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.chrome,
  },
  navButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  count: {
    position: 'absolute',
    top: 6,
    right: 5,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 10,
    lineHeight: 12,
  },
});
