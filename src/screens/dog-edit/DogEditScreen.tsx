import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Button, ConfirmDialog, Icon, Text, TitleHeader, useToast } from '@/components';
import { dogService, type Dog } from '@/features/dog';
import { colors, radius, spacing } from '@/theme';
import type { EditableField } from '../register/RegisterScreen';

/**
 * S2-E 프로필 편집 — 마이 "편집" 진입. 강아지 정보 요약 + 항목 탭 시 해당 필드 수정 화면(등록 플로우 재사용).
 * 각 필드는 개별 저장(수정 화면에서 즉시 반영), 하단 "수정 완료"는 마이로 복귀.
 */
export function DogEditScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [dog, setDog] = useState<Dog | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // 필드 수정 후 복귀할 때마다 최신값 재조회
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const d = id ? await dogService.get(id) : null;
        if (active) setDog(d);
      })();
      return () => {
        active = false;
      };
    }, [id])
  );

  const editField = (field: EditableField) =>
    router.push({ pathname: '/register', params: { mode: 'edit', dogId: id, field } });

  const onDelete = async () => {
    setConfirmDelete(false);
    if (id) await dogService.remove(id);
    router.back();
  };

  if (!dog) {
    // 로딩/삭제됨 — 빈 화면 (헤더만)
    return (
      <View style={styles.root}>
        <TitleHeader title="정보 편집" onBack={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <TitleHeader title={`${dog.name} 정보 편집`} onBack={() => router.back()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.md }]}
      >
        {/* 아바타 + 사진 바꾸기 (사진 업로드는 백엔드 R2 단계) */}
        <View style={styles.avatarBlock}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <DogFace size={57} />
            </View>
            <Pressable
              onPress={() => toast.show('사진 바꾸기는 곧 준비돼요', { emoji: '🐾' })}
              accessibilityRole="button"
              accessibilityLabel="사진 바꾸기"
              style={styles.cameraBadge}
            >
              <Icon name="camera" size={14} color={colors.white} />
            </Pressable>
          </View>
          <Text style={styles.photoHint}>사진 바꾸기</Text>
        </View>

        {/* 정보 리스트 — 항목 탭 시 해당 필드 수정 화면 */}
        <View style={styles.card}>
          <FieldRow label="이름" value={dog.name} onPress={() => editField('name')} />
          <FieldRow label="견종" value={dog.breed || '미설정'} onPress={() => editField('breed')} />
          <FieldRow label="생년월일" value={birthdayLabel(dog.birthday)} onPress={() => editField('birthday')} />
          <FieldRow label="성별" value={genderLabel(dog)} onPress={() => editField('gender')} />
          <FieldRow label="몸무게" value={dog.weightKg != null ? `${dog.weightKg}kg` : '미설정'} onPress={() => editField('weight')} last />
        </View>

        {/* 삭제 */}
        <Pressable onPress={() => setConfirmDelete(true)} accessibilityRole="button" style={styles.deleteRow}>
          <Text style={styles.deleteText}>{dog.name} 보내주기 (삭제)</Text>
        </Pressable>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Button label="수정 완료" onPress={() => router.back()} />
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        title={`${dog.name}를 삭제할까요?`}
        message="프로필과 연결된 정보가 사라져요. 이 동작은 되돌릴 수 없어요."
        confirmLabel="삭제"
        cancelLabel="취소"
        destructive
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </View>
  );
}

/* ---------- 정보 행 ---------- */

function FieldRow({
  label,
  value,
  onPress,
  last,
}: {
  label: string;
  value: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.rowPressed]}
    >
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowValueWrap}>
        <Text style={styles.rowValue}>{value}</Text>
        <Icon name="chevron-right" size={16} color={colors.textDisabled} />
      </View>
    </Pressable>
  );
}

/* ---------- 강아지 아바타 (디자인 S2-E 프레임 그대로) ---------- */

function DogFace({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Ellipse cx={32} cy={40} rx={17} ry={15} fill="#C98A5E" />
      <Ellipse cx={32} cy={45} rx={9} ry={8} fill="#F2D9C2" />
      <Path d="M14 20 Q10 34 20 34 Q22 24 24 22 Z" fill="#A66B42" />
      <Path d="M50 20 Q54 34 44 34 Q42 24 40 22 Z" fill="#A66B42" />
      <Circle cx={26} cy={38} r={2.4} fill="#3A2A1E" />
      <Circle cx={38} cy={38} r={2.4} fill="#3A2A1E" />
      <Ellipse cx={32} cy={44} rx={3} ry={2.2} fill="#3A2A1E" />
    </Svg>
  );
}

/* ---------- 값 포맷 ---------- */

/** "2023.03.14 (3살)" — 생년월일 없으면 "미설정". */
function birthdayLabel(iso?: string): string {
  if (!iso) return '미설정';
  const b = new Date(iso);
  if (Number.isNaN(b.getTime())) return '미설정';
  const y = b.getFullYear();
  const m = String(b.getMonth() + 1).padStart(2, '0');
  const d = String(b.getDate()).padStart(2, '0');
  const now = new Date();
  let age = now.getFullYear() - y;
  const hadBirthday =
    now.getMonth() > b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() >= b.getDate());
  if (!hadBirthday) age -= 1;
  return `${y}.${m}.${d} (${Math.max(0, age)}살)`;
}

function genderLabel(dog: Dog): string {
  if (!dog.gender) return '미설정';
  const base = dog.gender === 'male' ? '남아' : '여아';
  return dog.neutered ? `${base} · 중성화` : base;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xxl, gap: spacing.lg + 2 },

  avatarBlock: { alignItems: 'center', gap: spacing.sm + 2 },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.green500,
    borderWidth: 2.5,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: { fontSize: 13, color: colors.text400 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
    paddingHorizontal: 18,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.green050 },
  rowPressed: { backgroundColor: colors.green050 },
  rowLabel: { fontSize: 14, color: colors.text400 },
  rowValueWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowValue: { fontSize: 15, fontWeight: '700', color: colors.text900 },

  deleteRow: { alignItems: 'center', paddingTop: spacing.sm },
  deleteText: { fontSize: 13, color: colors.textDisabled, textDecorationLine: 'underline' },

  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, backgroundColor: colors.bg },
});
