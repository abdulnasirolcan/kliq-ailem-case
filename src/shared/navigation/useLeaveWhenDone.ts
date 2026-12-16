import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';

export function useLeaveWhenDone(isPending: boolean): () => void {
  const navigation = useNavigation();
  const [isDone, setIsDone] = useState(false);

  usePreventRemove(isPending, () => {});

  const canLeave = isDone && !isPending;
  useEffect(() => {
    if (canLeave) navigation.goBack();
  }, [canLeave, navigation]);

  return useCallback(() => setIsDone(true), []);
}
