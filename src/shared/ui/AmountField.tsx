import { formatAmountInput, parseAmountInput } from '@/shared/lib';

import { TextField } from './TextField';

interface AmountFieldProps {
  label: string;
  value: number;
  onChange: (amount: number) => void;
  error?: string | null;
  editable?: boolean;
  testID?: string;
}

export function AmountField({ value, onChange, ...props }: AmountFieldProps) {
  return (
    <TextField
      {...props}
      value={formatAmountInput(value)}
      placeholder="0"
      suffix="TL"
      keyboardType="number-pad"
      maxLength={13}
      onChangeText={(text) => onChange(parseAmountInput(text))}
    />
  );
}
