import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Text,
  Dimensions,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { ReactionType } from '../models/FeedModels';
import { Images } from '../../../assets/images';
import { useTheme } from '../../../shared/theme/ThemeProvider';

const SCREEN_W = Dimensions.get('window').width;

const REACTIONS: { type: ReactionType; icon: any; label: string }[] = [
  { type: 'like',  icon: Images.reacts.like,  label: 'Like'  },
  { type: 'love',  icon: Images.reacts.love,  label: 'Love'  },
  { type: 'care',  icon: Images.reacts.care,  label: 'Care'  },
  { type: 'haha',  icon: Images.reacts.haha,  label: 'Haha'  },
  { type: 'wow',   icon: Images.reacts.wow,   label: 'Wow'   },
  { type: 'sad',   icon: Images.reacts.sad,   label: 'Sad'   },
  { type: 'angry', icon: Images.reacts.angry, label: 'Angry' },
];

const ICON_SZ  = scale(44);
const H_PAD    = scale(10);
const ICON_GAP = scale(5);
const CARD_W   = REACTIONS.length * (ICON_SZ + ICON_GAP) - ICON_GAP + H_PAD * 2;
const CARD_H   = verticalScale(58);

interface Props {
  onSelect: (type: ReactionType) => void;
  onTapLike: () => void;
  onPickerVisible?: (visible: boolean) => void;
  onHintChange?: (hint: 'slide' | 'cancel') => void;
  children: React.ReactNode;
}

export const ReactionPicker: React.FC<Props> = ({
  onSelect,
  onTapLike,
  onPickerVisible,
  onHintChange,
  children,
}) => {
  const { colors, isDark } = useTheme();
  /* ── state ─────────────────────── */
  const [visible, setVisible]     = useState(false);
  const [hoveredIdx, setHovered]  = useState<number | null>(null);
  const hovRef     = useRef<number | null>(null);
  const visRef     = useRef(false);
  const wrapperRef = useRef<View>(null);
  const wLayout    = useRef({ x: 0, y: 0, w: 0, h: 0 });
  const [cardLeft, setCardLeft]   = useState(0);

  /* ── animations ────────────────── */
  const fade   = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(verticalScale(10))).current;
  const scales = useRef(REACTIONS.map(() => new Animated.Value(0.5))).current;
  const lifts  = useRef(REACTIONS.map(() => new Animated.Value(0))).current;

  /* ── measure ───────────────────── */
  const measure = useCallback(() => {
    wrapperRef.current?.measureInWindow((x, y, w, h) => {
      wLayout.current = { x, y, w, h };
      setCardLeft((SCREEN_W - CARD_W) / 2 - x);
    });
  }, []);

  /* ── show / hide ───────────────── */
  const show = useCallback(() => {
    measure();
    visRef.current = true;
    setVisible(true);
    onPickerVisible?.(true);
    onHintChange?.('slide');
    hovRef.current = null;
    setHovered(null);

    fade.setValue(0);
    slideY.setValue(verticalScale(10));
    scales.forEach(a => a.setValue(0.5));
    lifts.forEach(a => a.setValue(0));

    Animated.parallel([
      Animated.timing(fade,   { toValue: 1, duration: 140, useNativeDriver: true }),
      Animated.timing(slideY, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.stagger(30, scales.map(a =>
        Animated.spring(a, { toValue: 1, speed: 22, bounciness: 10, useNativeDriver: true }),
      )),
    ]).start();
  }, [measure, onPickerVisible, onHintChange]);

  const hide = useCallback(() => {
    visRef.current = false;
    hovRef.current = null;
    setHovered(null);
    Animated.timing(fade, { toValue: 0, duration: 80, useNativeDriver: true }).start(() => {
      setVisible(false);
      onPickerVisible?.(false);
      scales.forEach(a => a.setValue(0.5));
      lifts.forEach(a => a.setValue(0));
    });
  }, [onPickerVisible]);

  /* ── hit testing ───────────────── */
  const cardScreenLeft = (SCREEN_W - CARD_W) / 2;

  const idxAt = (absX: number): number | null => {
    const rel = absX - cardScreenLeft - H_PAD;
    const i = Math.floor(rel / (ICON_SZ + ICON_GAP));
    return i >= 0 && i < REACTIONS.length ? i : null;
  };

  // Is the finger near the card?  card Y in screen coords = wrapperY + cardTopOffset
  const cardTopOffset = -(CARD_H + scale(10));
  const nearCard = (absX: number, absY: number): boolean => {
    const { y: wy } = wLayout.current;
    const ct = wy + cardTopOffset;
    const m  = scale(20);
    // Also check the hint area below the card (roughly down to the wrapper)
    return absY >= ct - m && absY <= wy + wLayout.current.h + m &&
           absX >= cardScreenLeft - m && absX <= cardScreenLeft + CARD_W + m;
  };

  /* ── focus / unfocus ───────────── */
  const focus = useCallback((i: number) => {
    if (hovRef.current === i) return;
    hovRef.current = i;
    setHovered(i);
    REACTIONS.forEach((_, j) => {
      Animated.spring(scales[j], {
        toValue: j === i ? 1.5 : 1, speed: 28, bounciness: 8, useNativeDriver: true,
      }).start();
      Animated.spring(lifts[j], {
        toValue: j === i ? -scale(14) : 0, speed: 28, bounciness: 8, useNativeDriver: true,
      }).start();
    });
  }, []);

  const unfocus = useCallback(() => {
    if (hovRef.current === null) return;
    hovRef.current = null;
    setHovered(null);
    REACTIONS.forEach((_, j) => {
      Animated.spring(scales[j], { toValue: 1, speed: 22, bounciness: 4, useNativeDriver: true }).start();
      Animated.spring(lifts[j],  { toValue: 0, speed: 22, bounciness: 4, useNativeDriver: true }).start();
    });
  }, []);

  /* ── gestures ──────────────────── */

  // Quick tap → toggle like
  const tap = useMemo(() =>
    Gesture.Tap()
      .maxDuration(250)
      .onEnd(() => onTapLike())
      .runOnJS(true),
  [onTapLike]);

  // Hold → picker opens, then finger movement is tracked, release decides the outcome
  const pan = useMemo(() =>
    Gesture.Pan()
      .activateAfterLongPress(300)
      .onStart(() => {
        show();
      })
      .onUpdate((e) => {
        if (!visRef.current) return;
        const ax = e.absoluteX;
        const ay = e.absoluteY;

        if (nearCard(ax, ay)) {
          const i = idxAt(ax);
          if (i !== null) {
            focus(i);
          } else {
            unfocus();
          }
          onHintChange?.('slide');
        } else {
          unfocus();
          onHintChange?.('cancel');
        }
      })
      .onEnd(() => {
        if (!visRef.current) return;
        const sel = hovRef.current;
        unfocus();
        if (sel !== null) {
          onSelect(REACTIONS[sel].type);
        }
        hide();
      })
      .runOnJS(true),
  [show, hide, focus, unfocus, onSelect, onHintChange]);

  const gesture = useMemo(() =>
    Gesture.Exclusive(tap, pan),
  [tap, pan]);

  /* ── render ────────────────────── */
  const cardTop = cardTopOffset;

  return (
    <GestureDetector gesture={gesture}>
      <View ref={wrapperRef} style={styles.wrapper} collapsable={false}>
        {children}

        {visible && (
          <Animated.View
            style={[
              styles.card,
              {
                top: cardTop,
                left: cardLeft,
                opacity: fade,
                transform: [{ translateY: slideY }],
                backgroundColor: isDark ? colors.background : colors.surface,
                shadowColor: colors.textTitle,
              },
            ]}
            pointerEvents="none"
          >
            {REACTIONS.map((r, i) => (
              <View key={r.type} style={styles.slot}>
                {hoveredIdx === i && (
                  <View style={[styles.label, { backgroundColor: isDark ? colors.divider : 'rgba(0,0,0,0.78)' }]}>
                    <Text style={[styles.labelTxt, { color: isDark ? colors.textTitle : '#fff' }]}>{r.label}</Text>
                  </View>
                )}
                <Animated.Image
                  source={r.icon}
                  style={[
                    styles.icon,
                    { transform: [{ scale: scales[i] }, { translateY: lifts[i] }] },
                  ]}
                  resizeMode="contain"
                />
              </View>
            ))}
          </Animated.View>
        )}
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    overflow: 'visible',
    zIndex: 9999,
    flex: 1,
  },
  card: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: H_PAD,
    borderRadius: scale(36),
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    overflow: 'visible',
  },
  slot: {
    width: ICON_SZ,
    height: ICON_SZ,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  icon: {
    width: ICON_SZ,
    height: ICON_SZ,
  },
  label: {
    position: 'absolute',
    bottom: ICON_SZ + scale(4),
    paddingHorizontal: scale(8),
    paddingVertical: scale(3),
    borderRadius: scale(12),
    zIndex: 99,
    alignSelf: 'center',
  },
  labelTxt: {
    fontSize: scale(10),
    fontWeight: '700',
  },
});
