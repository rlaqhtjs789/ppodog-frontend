import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmDialog, Icon, IconButton, Text, TitleHeader, useToast } from '@/components';
import { dogService, type Dog } from '@/features/dog';
import {
  CONDITION_ICON_COLOR,
  RouteCard,
  WalkStatsCard,
  formatDateTime,
  walkName,
  walkService,
  type Walk,
} from '@/features/walk';
import { colors, radius, spacing } from '@/theme';

/**
 * S7-2 기록 상세 — 기록 탭에서 항목을 탭하면 열리는 읽기 전용 상세.
 * 헤더(뒤로 + 산책명 + 공유) · 날짜/편집 · 경로 카드 · 통계 · 컨디션(읽기전용) · 메모 · 사진 · 삭제.
 * 완료 직후 입력 화면(S7)과 달리 여기선 값을 보여주기만 하고, 수정은 "편집"(→S7 편집 모드)에서.
 */
export function WalkDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [walk, setWalk] = useState<Walk | null | undefined>(undefined); // undefined=로딩, null=없음
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [showDelete, setShowDelete] = useState(false);

  // 편집 후 복귀 시 최신값 재조회
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [w, ds] = await Promise.all([id ? walkService.get(id) : undefined, dogService.list()]);
        if (!active) return;
        setWalk(w ?? null);
        setDogs(ds);
      })();
      return () => {
        active = false;
      };
    }, [id])
  );

  const dogLabel = walk ? walk.dogIds.map((did) => dogs.find((d) => d.id === did)?.name).filter(Boolean).join(', ') : '';

  const onShare = () => {
    if (!walk) return;
    const km = (walk.distanceM / 1000).toFixed(1);
    const who = dogLabel || '우리 강아지';
    void Share.share({ message: `${who}와 ${km}km 산책 완료! 🐾 오늘도 뽀독뽀독 #뽀독` });
  };

  const onDelete = async () => {
    setShowDelete(false);
    if (id) await walkService.remove(id);
    router.back();
  };

  if (walk == null) {
    return (
      <View style={styles.root}>
        <TitleHeader title="산책 상세" onBack={() => router.back()} />
        {walk === null ? (
          <View style={styles.notFound}>
            <Icon name="paw" size={40} color={colors.textDisabled} />
            <Text style={styles.notFoundText}>산책 기록을 찾을 수 없어요</Text>
          </View>
        ) : null}
      </View>
    );
  }

  const cond = walk.condition;

  return (
    <View style={styles.root}>
      <TitleHeader
        title={walkName(walk.startedAt)}
        onBack={() => router.back()}
        right={<IconButton name="send" size={19} onPress={onShare} accessibilityLabel="공유" />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
      >
        {/* 날짜 + 편집 */}
        <View style={styles.metaRow}>
          <Text style={styles.metaDate}>
            {formatDateTime(walk.startedAt)}
            {dogLabel ? ` · ${dogLabel}` : ''}
          </Text>
          <Pressable
            onPress={() => router.push(`/walk/complete?id=${walk.id}&mode=edit`)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.editPill, pressed && styles.pressed]}
          >
            <Icon name="pencil" size={14} color={colors.green700} />
            <Text style={styles.editText}>편집</Text>
          </Pressable>
        </View>

        <RouteCard path={walk.path} />
        <WalkStatsCard walk={walk} />

        {/* 컨디션 (읽기 전용) */}
        <View style={styles.condRow}>
          <View style={styles.condCard}>
            <Icon name="drop" size={15} color={CONDITION_ICON_COLOR.pee} />
            <Text style={styles.condText}>
              <Text style={styles.condNum}>{cond?.pee ?? 0}</Text>회
            </Text>
          </View>
          <View style={styles.condCard}>
            <Icon name="poop" size={15} color={CONDITION_ICON_COLOR.poo} />
            <Text style={styles.condText}>
              <Text style={styles.condNum}>{cond?.poo ?? 0}</Text>회
            </Text>
          </View>
        </View>

        {/* 메모 (있을 때만) */}
        {cond?.note ? (
          <View style={styles.memoCard}>
            <Text style={styles.memoLabel}>메모</Text>
            <Text style={styles.memoText}>{cond.note}</Text>
          </View>
        ) : null}

        {/* 사진 (업로드는 백엔드 단계 — 지금은 추가 안내) */}
        <Pressable
          onPress={() => toast.show('사진 첨부는 곧 준비돼요', { emoji: '🐾' })}
          accessibilityRole="button"
          style={({ pressed }) => [styles.photoAdd, pressed && styles.pressed]}
        >
          <Icon name="camera" size={18} color={colors.green700} />
          <Text style={styles.photoAddText}>사진 추가</Text>
        </Pressable>

        {/* 삭제 */}
        <Pressable
          onPress={() => setShowDelete(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
        >
          <Text style={styles.deleteText}>이 기록 삭제</Text>
        </Pressable>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="이 산책 기록을 삭제할까요?"
        message="삭제하면 되돌릴 수 없어요."
        confirmLabel="삭제"
        destructive
        onConfirm={onDelete}
        onCancel={() => setShowDelete(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.lg },

  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  notFoundText: { fontSize: 15, color: colors.text400 },

  // 날짜 + 편집
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  metaDate: { flex: 1, fontSize: 13, color: colors.text400 },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.green100,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  editText: { fontSize: 12, fontWeight: '700', color: colors.green700 },

  // 컨디션 읽기전용
  condRow: { flexDirection: 'row', gap: 10 },
  condCard: {
    flex: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  condText: { fontSize: 14, color: colors.text900 },
  condNum: { fontSize: 14, fontWeight: '800', color: colors.text900 },

  // 메모
  memoCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 6,
  },
  memoLabel: { fontSize: 12, fontWeight: '700', color: colors.text400 },
  memoText: { fontSize: 14, lineHeight: 22, color: colors.text900 },

  // 사진 추가
  photoAdd: {
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.green100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  photoAddText: { fontSize: 15, fontWeight: '700', color: colors.green700 },

  // 삭제
  deleteBtn: { alignItems: 'center', paddingVertical: spacing.sm },
  deleteText: { fontSize: 13, fontWeight: '600', color: colors.textDisabled },

  pressed: { opacity: 0.9 },
});
