import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmDialog, Icon, IconButton, PawLogo, Text, TitleHeader, useToast } from '@/components';
import {
  InquiryComposeSheet,
  InquiryStatusBadge,
  inquiryService,
  type Inquiry,
  type InquiryAnswer,
} from '@/features/inquiry';
import { colors, radius, spacing } from '@/theme';

/**
 * S9 문의 상세 — 문의 목록에서 항목 탭. 질문(게시글) + 뽀독팀 답변 스레드 + 추가 문의/종료.
 * 목데이터 프리뷰 — 추가 문의/문의 종료 등 쓰기 액션은 백엔드(inquiries) 연동 후.
 */
export function InquiryDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [inquiry, setInquiry] = useState<Inquiry | null | undefined>(undefined); // undefined=로딩, null=없음
  const [showDelete, setShowDelete] = useState(false);
  const [showCompose, setShowCompose] = useState(false);

  useEffect(() => {
    let active = true;
    void inquiryService.get(id).then((v) => {
      if (active) setInquiry(v ?? null);
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (inquiry == null) {
    return (
      <View style={styles.root}>
        <TitleHeader title="문의 상세" onBack={() => router.back()} />
        {inquiry === null ? (
          <View style={styles.notFound}>
            <Icon name="chat" size={40} color={colors.textDisabled} />
            <Text style={styles.notFoundText}>문의를 찾을 수 없어요</Text>
          </View>
        ) : null}
      </View>
    );
  }

  const soon = (what: string) => toast.show(`${what}은 곧 준비돼요`, { emoji: '🐾' });

  const onDelete = async () => {
    setShowDelete(false);
    if (id) await inquiryService.remove(id);
    router.back();
  };

  return (
    <View style={styles.root}>
      <TitleHeader
        title="문의 상세"
        onBack={() => router.back()}
        right={
          <IconButton
            name="trash"
            size={19}
            color={colors.text900}
            onPress={() => setShowDelete(true)}
            accessibilityLabel="문의 삭제"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: spacing.xl }]}
      >
        {/* 질문(게시글) */}
        <View style={styles.questionCard}>
          <View style={styles.metaRow}>
            <InquiryStatusBadge status={inquiry.status} />
            <Text style={styles.timestamp}>{formatDateTime(inquiry.createdAt)}</Text>
          </View>
          <Text style={styles.questionTitle}>{inquiry.title}</Text>
          <Text style={styles.questionBody}>{inquiry.body}</Text>
          {inquiry.attachments?.length ? (
            <View style={styles.attachRow}>
              {inquiry.attachments.map((label, i) => (
                <View key={i} style={styles.attachThumb}>
                  <Text style={styles.attachText}>{label}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* 답변 스레드 */}
        {inquiry.answers.length > 0 ? (
          <>
            <Text style={styles.answerHeading}>답변 {inquiry.answers.length}</Text>
            {inquiry.answers.map((a, i) => (
              <AnswerCard key={i} answer={a} />
            ))}
            <View style={styles.infoBanner}>
              <Icon name="chat" size={17} color={colors.green500} />
              <Text style={styles.infoText}>답변이 도움이 안 됐다면 아래 버튼으로 추가 문의를 남겨주세요</Text>
            </View>
          </>
        ) : (
          <View style={styles.waitingCard}>
            <Icon name="chat" size={22} color={colors.green500} />
            <Text style={styles.waitingText}>아직 뽀독팀의 답변을 기다리고 있어요</Text>
            <Text style={styles.waitingSub}>보통 1영업일 안에 답변드려요</Text>
          </View>
        )}
      </ScrollView>

      {/* 하단 액션 */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Pressable
          onPress={() => setShowCompose(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.footerBtn, styles.footerGhost, pressed && styles.pressed]}
        >
          <Text style={styles.footerGhostText}>추가 문의</Text>
        </Pressable>
        <Pressable
          onPress={() => soon('문의 종료')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.footerBtn, styles.footerPrimary, pressed && styles.pressed]}
        >
          <Text style={styles.footerPrimaryText}>문의 종료</Text>
        </Pressable>
      </View>

      {/* 삭제 확인 (시트6) */}
      <ConfirmDialog
        visible={showDelete}
        icon="trash"
        title="이 문의를 삭제할까요?"
        message="받은 답변까지 함께 삭제되고 복구할 수 없어요"
        confirmLabel="삭제하기"
        cancelLabel="남겨둘래요"
        destructive
        onConfirm={onDelete}
        onCancel={() => setShowDelete(false)}
      />

      {/* 추가 문의 작성 (시트5) */}
      <InquiryComposeSheet
        visible={showCompose}
        onClose={() => setShowCompose(false)}
        onSubmitted={() => {
          setShowCompose(false);
          toast.show('문의가 등록됐어요', { emoji: '🐾' });
          router.back();
        }}
      />
    </View>
  );
}

/* ---------- 답변 카드 ---------- */

function AnswerCard({ answer }: { answer: InquiryAnswer }) {
  return (
    <View style={styles.answerCard}>
      <View style={styles.answerHead}>
        <View style={styles.avatar}>
          <PawLogo size={18} />
        </View>
        <View style={styles.answerWho}>
          <Text style={styles.answerAuthor}>{answer.author}</Text>
          <Text style={styles.answerTime}>{formatDateTime(answer.createdAt)}</Text>
        </View>
        {answer.official ? (
          <View style={styles.officialBadge}>
            <Text style={styles.officialText}>공식 답변</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.answerBody}>{answer.body}</Text>
    </View>
  );
}

/** "2026.07.12 오후 7:02" */
function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const h24 = d.getHours();
  const ampm = h24 < 12 ? '오전' : '오후';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${d.getFullYear()}.${mm}.${dd} ${ampm} ${h12}:${min}`;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.lg - 2 },

  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  notFoundText: { fontSize: 15, color: colors.text400 },

  // 질문 카드
  questionCard: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  timestamp: { fontSize: 11, color: colors.textDisabled },
  questionTitle: { fontSize: 17, fontWeight: '800', color: colors.text900, lineHeight: 24 },
  questionBody: { fontSize: 14, lineHeight: 24, color: colors.text600 },
  attachRow: { flexDirection: 'row', gap: spacing.sm },
  attachThumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: '#EAF3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachText: { fontSize: 11, color: colors.text400 },

  // 답변
  answerHeading: { fontSize: 13, fontWeight: '800', color: colors.text900, paddingLeft: spacing.xs },
  answerCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg + 2,
    gap: spacing.sm + 2,
  },
  answerHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerWho: { flexDirection: 'column' },
  answerAuthor: { fontSize: 13, fontWeight: '800', color: colors.green700 },
  answerTime: { fontSize: 11, color: colors.textDisabled },
  officialBadge: {
    marginLeft: 'auto',
    backgroundColor: colors.green100,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  officialText: { fontSize: 11, fontWeight: '800', color: colors.green700 },
  answerBody: { fontSize: 14, lineHeight: 23, color: colors.text900 },

  // 안내 배너
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    borderRadius: radius.lg,
    backgroundColor: colors.green050,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20, color: colors.text600 },

  // 대기(답변 전) 상태
  waitingCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  waitingText: { fontSize: 14, fontWeight: '700', color: colors.text900 },
  waitingSub: { fontSize: 12, color: colors.text400 },

  // 하단 액션
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.bg,
  },
  footerBtn: {
    flex: 1,
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerGhost: { backgroundColor: colors.green100 },
  footerGhostText: { fontSize: 15, fontWeight: '700', color: colors.green700 },
  footerPrimary: { backgroundColor: colors.green500 },
  footerPrimaryText: { fontSize: 15, fontWeight: '700', color: colors.white },
  pressed: { opacity: 0.92 },
});
