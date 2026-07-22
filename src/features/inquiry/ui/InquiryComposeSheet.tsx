import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BottomSheet, Button, Icon, Text, useToast } from '@/components';
import { colors, radius, spacing } from '@/theme';
import { inquiryService } from '../service/inquiryService';
import type { Inquiry } from '../service/types';

const CATEGORIES = ['산책 기록', '구독/결제', '계정', '오류 신고', '기타'] as const;
const BODY_MAX = 500;

export type InquiryComposeSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** 등록 완료 시 생성된 문의 전달 */
  onSubmitted: (inquiry: Inquiry) => void;
};

/**
 * 시트5 새 문의 쓰기 — "새 문의 쓰기"(S8)·"추가 문의"(S9) 공용.
 * 유형 칩 + 제목 + 본문(글자수) + 첨부 + 문의 등록. 실제 접수는 목 저장소(백엔드 전).
 */
export function InquiryComposeSheet({ visible, onClose, onSubmitted }: InquiryComposeSheetProps) {
  const toast = useToast();
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // 열릴 때마다 초기화
  useEffect(() => {
    if (visible) {
      setCategory(CATEGORIES[0]);
      setTitle('');
      setBody('');
    }
  }, [visible]);

  const canSubmit = title.trim().length > 0 && body.trim().length > 0;

  const submit = async () => {
    if (!canSubmit) return;
    const created = await inquiryService.create({ title, body, category });
    onSubmitted(created);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} avoidKeyboard>
      <Text style={styles.title}>무엇이 궁금하세요?</Text>

      {/* 유형 칩 */}
      <View style={styles.chips}>
        {CATEGORIES.map((c) => {
          const on = c === category;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              accessibilityRole="button"
              style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
            >
              <Text style={[styles.chipText, on ? styles.chipTextOn : styles.chipTextOff]}>{c}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* 제목 */}
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="제목을 입력해주세요"
        placeholderTextColor={colors.textDisabled}
        style={styles.titleInput}
        maxLength={60}
      />

      {/* 본문 */}
      <View style={styles.bodyBox}>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="어떤 점이 궁금하거나 불편하셨나요?"
          placeholderTextColor={colors.textDisabled}
          style={styles.bodyInput}
          multiline
          maxLength={BODY_MAX}
          textAlignVertical="top"
        />
        <Text style={styles.counter}>
          {body.length} / {BODY_MAX}
        </Text>
      </View>

      {/* 첨부 (업로드는 백엔드 단계) */}
      <View style={styles.attachRow}>
        <Pressable
          onPress={() => toast.show('사진 첨부는 곧 준비돼요', { emoji: '🐾' })}
          accessibilityRole="button"
          style={styles.attachAdd}
        >
          <Icon name="camera" size={20} color={colors.text400} />
          <Text style={styles.attachCount}>0/3</Text>
        </Pressable>
      </View>

      <Button label="문의 등록" fullWidth disabled={!canSubmit} onPress={submit} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 19, fontWeight: '800', color: colors.text900, textAlign: 'center' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  chip: { borderRadius: radius.pill, paddingVertical: 9, paddingHorizontal: 15, borderWidth: 1.5 },
  chipOn: { backgroundColor: colors.green500, borderColor: colors.green500 },
  chipOff: { backgroundColor: colors.bg, borderColor: colors.border },
  chipText: { fontSize: 13 },
  chipTextOn: { color: colors.white, fontWeight: '800' },
  chipTextOff: { color: colors.text600, fontWeight: '600' },

  titleInput: {
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    fontFamily: 'Pretendard-Bold',
    fontSize: 15,
    color: colors.text900,
  },

  bodyBox: {
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.green500,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md + 2,
    paddingBottom: spacing.sm,
    minHeight: 110,
  },
  bodyInput: {
    flex: 1,
    fontFamily: 'Pretendard-Regular',
    fontSize: 14,
    lineHeight: 22,
    color: colors.text900,
    padding: 0,
  },
  counter: { fontSize: 11, color: colors.textDisabled, textAlign: 'right', marginTop: spacing.xs },

  attachRow: { flexDirection: 'row', gap: spacing.sm },
  attachAdd: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#D8E5DC',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  attachCount: { fontSize: 10, color: colors.text400 },
});
