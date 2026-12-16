import { useEffect, useRef } from 'react';
import {
  Keyboard,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  TextInput,
} from 'react-native';

const SPACE_BELOW_INPUT = 56;

export function useFocusedInputScroll(coveredHeight: number) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', ({ endCoordinates }) => {
      const visibleBottom = endCoordinates.screenY - coveredHeight - SPACE_BELOW_INPUT;
      TextInput.State.currentlyFocusedInput()?.measureInWindow((_x, y, _width, height) => {
        const overflow = y + height - visibleBottom;
        if (overflow > 0) {
          scrollRef.current?.scrollTo({ y: offset.current + overflow, animated: true });
        }
      });
    });
    return () => subscription.remove();
  }, [coveredHeight]);

  const handleScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = nativeEvent.contentOffset.y;
  };

  return { scrollRef, handleScroll };
}
