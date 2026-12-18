import { useState } from 'react';

import { formatAmountInput, getCurrencySymbol, readAmountInput } from '@/shared/lib';

import { TextField } from './TextField';

interface AmountFieldProps {
  label: string;
  value: number;
  onChange: (amount: number) => void;
  decimals?: number;
  currency?: string;
  error?: string | null;
  editable?: boolean;
  testID?: string;
}

export function AmountField({
  value,
  onChange,
  decimals = 2,
  currency,
  ...props
}: AmountFieldProps) {
  const [text, setText] = useState(() => formatAmountInput(value, decimals));
  const shownText =
    readAmountInput(text, decimals).amount === value ? text : formatAmountInput(value, decimals);

  return (
    <TextField
      {...props}
      value={shownText}
      placeholder="0"
      suffix={getCurrencySymbol(currency)}
      kind={decimals > 0 ? 'decimal' : 'digits'}
      maxLength={15}
      onChangeText={(raw) => {
        const next = readAmountInput(raw, decimals);
        setText(next.text);
        onChange(next.amount);
      }}
    />
  );
}
