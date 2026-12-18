import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { SheetHeader } from '@/components/sheet-header';
import { TextField } from '@/components/text-field';
import { copy } from '@/copy/id';
import { setUsdRate, useUsdRate } from '@/db/settings';
import { currencySymbol, formatAmount, parseAmount } from '@/lib/money';

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/akun');
}

/** The USD rate, entered by hand, used to convert USD spending for budget math. */
export default function UsdRateScreen() {
  const { rate, loaded } = useUsdRate();
  return (
    <Screen top={16}>
      <SheetHeader title={copy.kurs.title} onBack={close} />
      {loaded && <UsdRateForm initialRate={rate} />}
    </Screen>
  );
}

function UsdRateForm({ initialRate }: { initialRate: number | null }) {
  const [text, setText] = useState(initialRate === null ? '' : formatAmount(initialRate));
  const [error, setError] = useState<string>();

  const save = () => {
    const rate = parseAmount(text);
    if (rate === null || rate <= 0) {
      setError(copy.kurs.invalid);
      return;
    }
    setUsdRate(rate);
    close();
  };

  return (
    <>
      <TextField
        label={copy.kurs.label}
        prefix={currencySymbol('IDR')}
        large
        placeholder="16.500"
        value={text}
        onChangeText={(next) => {
          setText(next);
          setError(undefined);
        }}
        keyboardType="number-pad"
        autoFocus
        onSubmitEditing={save}
        hint={copy.kurs.hint}
        error={error}
      />
      <Button label={copy.common.save} size="xl" onPress={save} style={styles.save} />
    </>
  );
}

const styles = StyleSheet.create({
  save: {
    marginTop: 8,
  },
});
