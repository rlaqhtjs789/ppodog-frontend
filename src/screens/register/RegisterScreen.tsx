import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, Icon, Text, useToast } from '@/components';
import { dogService, type DogGender } from '@/features/dog';
import { POPULAR_BREEDS } from '@/features/dog/breeds';
import { colors, radius, spacing } from '@/theme';

const TOTAL_STEPS = 5;

/** 편집 모드에서 단일 필드 ↔ 스텝 매핑 */
export type EditableField = 'name' | 'breed' | 'birthday' | 'gender' | 'weight';
const FIELD_STEP: Record<EditableField, number> = { name: 0, breed: 1, birthday: 2, gender: 3, weight: 4 };
const FIELD_TITLE: Record<EditableField, string> = {
  name: '이름 수정',
  breed: '견종 수정',
  birthday: '생년월일 수정',
  gender: '성별 수정',
  weight: '몸무게 수정',
};

/**
 * S2 강아지 등록 / S2-E 필드 수정 — 게스트는 로컬, 로그인 상태는 서버에 저장. 한 화면에 하나씩 스텝 플로우.
 * - 등록 모드(기본): 이름 → 견종 → 생년월일 → 성별 → 몸무게 5스텝 후 dogService.create → 홈.
 * - 수정 모드(`mode=edit&dogId=&field=`): 해당 필드 스텝 하나만 프리필로 열어 dogService.update → 뒤로.
 */
export function RegisterScreen() {
  const router = useRouter();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string; dogId?: string; field?: string }>();
  const isEdit = params.mode === 'edit';
  const editField = (params.field as EditableField | undefined) ?? undefined;

  const [step, setStep] = useState(isEdit && editField ? FIELD_STEP[editField] : 0);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [breedQuery, setBreedQuery] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [gender, setGender] = useState<DogGender | undefined>(undefined);
  const [neutered, setNeutered] = useState(false);
  const [weight, setWeight] = useState('');
  const [saving, setSaving] = useState(false);

  // 수정 모드: 기존 강아지 값으로 프리필
  useEffect(() => {
    if (!isEdit || !params.dogId) return;
    let active = true;
    (async () => {
      const dog = await dogService.get(params.dogId as string);
      if (!active || !dog) return;
      setName(dog.name);
      setBreed(dog.breed);
      if (dog.birthday) {
        const [y, m, d] = dog.birthday.split('-');
        setYear(y ?? '');
        setMonth(m ? String(Number(m)) : '');
        setDay(d ? String(Number(d)) : '');
      }
      setGender(dog.gender);
      setNeutered(!!dog.neutered);
      setWeight(dog.weightKg != null ? String(dog.weightKg) : '');
    })();
    return () => {
      active = false;
    };
  }, [isEdit, params.dogId]);

  // 진행바 — 스텝 변경 시 폭을 부드럽게 채움(토스 느낌). 트랙 실측 폭 기준 px 애니메이션.
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useRef(new Animated.Value((step + 1) / TOTAL_STEPS)).current;
  useEffect(() => {
    Animated.timing(progress, {
      toValue: (step + 1) / TOTAL_STEPS,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [step, progress]);

  const nickname = name.trim() || '우리 아이';

  const age = useMemo(() => computeAge(year, month, day), [year, month, day]);

  const filteredBreeds = useMemo(() => {
    const q = breedQuery.trim();
    if (!q) return POPULAR_BREEDS;
    return POPULAR_BREEDS.filter((b) => b.includes(q));
  }, [breedQuery]);

  const canProceed = step === 0 ? name.trim().length > 0
    : step === 1 ? breed.length > 0
    : step === 2 ? isValidBirthday(year, month, day)
    : step === 3 ? gender != null
    : Number(weight) > 0 && Number.isFinite(Number(weight));

  const goBack = () => (isEdit || step === 0 ? router.back() : setStep((s) => s - 1));

  // 수정 모드: 해당 필드만 patch 로 저장 후 S2-E 로 복귀
  const saveEdit = async () => {
    if (!isEdit || !editField || !params.dogId) return;
    setSaving(true);
    try {
      await dogService.update(params.dogId, fieldPatch(editField, { name, breed, year, month, day, gender, neutered, weight }));
      router.back();
    } catch {
      toast.show('강아지 정보를 저장하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  const goNext = async () => {
    if (isEdit) return saveEdit();
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
      return;
    }
    setSaving(true);
    try {
      await dogService.create({
        name: name.trim(),
        breed,
        birthday: toISODate(year, month, day),
        gender,
        neutered,
        weightKg: Number(weight),
      });
      router.replace('/(tabs)');
    } catch {
      toast.show('강아지를 등록하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* 헤더: 등록=뒤로+진행바+n/5, 수정=뒤로+필드 타이틀 */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={goBack} hitSlop={10} style={styles.back} accessibilityRole="button">
          <Icon name="chevron-back" size={22} color={colors.text900} />
        </Pressable>
        {isEdit ? (
          <Text style={styles.editTitle} numberOfLines={1}>
            {editField ? FIELD_TITLE[editField] : '수정'}
          </Text>
        ) : (
          <>
            <View
              style={styles.progressTrack}
              onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
            >
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, trackWidth] }) },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>{step + 1} / {TOTAL_STEPS}</Text>
          </>
        )}
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && (
          <Step title={'우리 강아지\n이름이 뭐예요?'} subtitle="나중에 언제든 바꿀 수 있어요">
            <View style={styles.underlineField}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="이름 입력"
                placeholderTextColor={colors.textDisabled}
                style={styles.underlineInput}
                autoFocus
                returnKeyType="next"
                maxLength={20}
              />
            </View>
          </Step>
        )}

        {step === 1 && (
          <Step title={`${nickname}는\n어떤 아이예요?`} subtitle="견종을 골라주세요 · 모르면 믹스견!">
            <View style={styles.searchField}>
              <TextInput
                value={breedQuery}
                onChangeText={setBreedQuery}
                placeholder="견종 검색 (예: 푸들)"
                placeholderTextColor={colors.textDisabled}
                style={styles.searchInput}
              />
            </View>
            <View style={styles.chipWrap}>
              {filteredBreeds.map((b) => (
                <Chip key={b} label={b} selected={breed === b} onPress={() => setBreed(b)} />
              ))}
              {breedQuery.trim().length > 0 && !POPULAR_BREEDS.includes(breedQuery.trim() as never) ? (
                <Chip
                  label={`"${breedQuery.trim()}" 직접 입력`}
                  selected={breed === breedQuery.trim()}
                  onPress={() => setBreed(breedQuery.trim())}
                />
              ) : null}
            </View>
          </Step>
        )}

        {step === 2 && (
          <Step title={`${nickname} 생일은\n언제예요?`} subtitle="나이를 자동으로 계산해드려요">
            <View style={styles.dateRow}>
              <DateBox value={year} onChange={setYear} unit="년" width={92} max={4} />
              <DateBox value={month} onChange={setMonth} unit="월" width={62} max={2} />
              <DateBox value={day} onChange={setDay} unit="일" width={62} max={2} />
            </View>
            {age !== null ? (
              <View style={styles.ageBadge}>
                <Text style={styles.ageText}>{nickname}는 지금 {age}살이에요</Text>
              </View>
            ) : (
              <Text variant="caption" style={styles.hint}>건강 기록에 활용돼요 · 모르면 건너뛰어도 돼요</Text>
            )}
          </Step>
        )}

        {step === 3 && (
          <Step title={`${nickname}는 남아? 여아?`} subtitle="건강 기록에 활용돼요">
            <View style={styles.genderRow}>
              <GenderCard label="남아" icon="male" active={gender === 'male'} onPress={() => setGender('male')} />
              <GenderCard label="여아" icon="female" active={gender === 'female'} onPress={() => setGender('female')} />
            </View>
            <Pressable style={styles.toggleRow} onPress={() => setNeutered((v) => !v)}>
              <View style={[styles.checkbox, neutered && styles.checkboxOn]}>
                {neutered ? <Icon name="check" size={16} color={colors.white} /> : null}
              </View>
              <Text variant="body" color={colors.text900} style={styles.toggleLabel}>중성화 했어요</Text>
            </Pressable>
          </Step>
        )}

        {step === 4 && (
          <Step title={'몸무게는\n얼마나 나가요?'} subtitle="건강 기록에 활용돼요">
            <View style={styles.weightField}>
              <TextInput
                value={weight}
                onChangeText={(t) => setWeight(t.replace(/[^0-9.]/g, ''))}
                placeholder="0.0"
                placeholderTextColor={colors.textDisabled}
                style={styles.weightInput}
                keyboardType="decimal-pad"
                autoFocus
                maxLength={5}
              />
              <Text style={styles.weightUnit}>kg</Text>
            </View>
          </Step>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Button
          label={isEdit ? '저장' : step === TOTAL_STEPS - 1 ? '완료' : '다음'}
          onPress={goNext}
          disabled={!canProceed}
          loading={saving}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

/* ---------- 스텝 내부 조각 ---------- */

function Step({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>{title}</Text>
      <Text variant="body" color={colors.text400} style={styles.stepSubtitle}>{subtitle}</Text>
      <View style={styles.stepControl}>{children}</View>
    </View>
  );
}

function DateBox({
  value,
  onChange,
  unit,
  width,
  max,
}: {
  value: string;
  onChange: (t: string) => void;
  unit: string;
  width: number;
  max: number;
}) {
  return (
    <View style={styles.dateBoxWrap}>
      <View style={[styles.dateBox, { width }]}>
        <TextInput
          value={value}
          onChangeText={(t) => onChange(t.replace(/[^0-9]/g, '').slice(0, max))}
          placeholder={'0'.repeat(max === 4 ? 4 : 1)}
          placeholderTextColor={colors.textDisabled}
          keyboardType="number-pad"
          style={styles.dateInput}
          maxLength={max}
        />
      </View>
      <Text variant="caption" style={styles.dateUnit}>{unit}</Text>
    </View>
  );
}

/** 성별 아이콘 고정 색 — 선택 여부와 무관하게 남아=파랑/여아=핑크(디자인 색 코드) */
const GENDER_ICON_COLOR = { male: '#4A90D9', female: '#D96A9C' } as const;

function GenderCard({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: 'male' | 'female';
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.genderCard, active && styles.genderCardOn]} onPress={onPress}>
      <Icon name={icon} size={32} color={GENDER_ICON_COLOR[icon]} />
      <Text style={styles.genderLabel} color={active ? colors.green700 : colors.text600}>{label}</Text>
    </Pressable>
  );
}

/* ---------- 헬퍼 ---------- */

type EditState = {
  name: string;
  breed: string;
  year: string;
  month: string;
  day: string;
  gender: DogGender | undefined;
  neutered: boolean;
  weight: string;
};

/** 수정 모드에서 편집 필드 하나만 담은 patch 를 만든다. */
function fieldPatch(field: EditableField, s: EditState) {
  switch (field) {
    case 'name':
      return { name: s.name.trim() };
    case 'breed':
      return { breed: s.breed };
    case 'birthday':
      return { birthday: toISODate(s.year, s.month, s.day) };
    case 'gender':
      return { gender: s.gender, neutered: s.neutered };
    case 'weight':
      return { weightKg: s.weight ? Number(s.weight) : undefined };
  }
}

function toISODate(y: string, m: string, d: string): string | undefined {
  if (!y || y.length < 4) return undefined;
  const mm = (m || '1').padStart(2, '0');
  const dd = (d || '1').padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function isValidBirthday(y: string, m: string, d: string): boolean {
  if (y.length !== 4 || !m || !d) return false;
  const iso = toISODate(y, m, d);
  if (!iso) return false;
  const parsed = new Date(`${iso}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime())
    && parsed.toISOString().slice(0, 10) === iso
    && parsed <= new Date();
}

function computeAge(y: string, m: string, d: string): number | null {
  if (!y || y.length < 4) return null;
  const year = Number(y);
  if (Number.isNaN(year) || year < 1990 || year > new Date().getFullYear()) return null;
  const now = new Date();
  let age = now.getFullYear() - year;
  const mm = Number(m) || 1;
  const dd = Number(d) || 1;
  const hadBirthday = now.getMonth() + 1 > mm || (now.getMonth() + 1 === mm && now.getDate() >= dd);
  if (!hadBirthday) age -= 1;
  return Math.max(0, age);
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },

  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xl },
  back: { width: 32, height: 36, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.green100, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.green500 },
  progressLabel: { fontSize: 13, fontWeight: '700', color: colors.text400 },
  editTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.text900, marginRight: 32 },

  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 28, paddingTop: 36, paddingBottom: spacing.xl },

  step: { gap: spacing.md },
  stepTitle: { fontSize: 26, fontWeight: '800', color: colors.text900, lineHeight: 35 },
  stepSubtitle: {},
  stepControl: { marginTop: spacing.xxl },

  underlineField: { borderBottomWidth: 2, borderBottomColor: colors.green500, paddingVertical: spacing.sm },
  underlineInput: { fontFamily: 'Pretendard-Bold', fontSize: 24, color: colors.text900, padding: 0 },

  searchField: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  searchInput: { fontFamily: 'Pretendard-Regular', fontSize: 15, color: colors.text900, padding: 0 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },

  dateRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  dateBoxWrap: { alignItems: 'center', gap: 6 },
  dateBox: {
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateInput: { fontFamily: 'Pretendard-ExtraBold', fontSize: 24, color: colors.text900, textAlign: 'center', padding: 0, width: '100%' },
  dateUnit: { color: colors.text400 },
  ageBadge: {
    marginTop: spacing.xl,
    alignSelf: 'flex-start',
    backgroundColor: colors.green100,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  ageText: { fontSize: 15, fontWeight: '700', color: colors.green700 },
  hint: { marginTop: spacing.lg },

  genderRow: { flexDirection: 'row', gap: spacing.md },
  genderCard: {
    flex: 1,
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  genderCardOn: { backgroundColor: colors.green100, borderColor: colors.green500, borderWidth: 2 },
  genderLabel: { fontSize: 16, fontWeight: '800' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.green500, borderColor: colors.green500 },
  toggleLabel: {},

  weightField: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, borderBottomWidth: 2, borderBottomColor: colors.green500, paddingVertical: spacing.sm },
  weightInput: { flex: 1, fontFamily: 'Pretendard-ExtraBold', fontSize: 40, color: colors.text900, padding: 0 },
  weightUnit: { fontSize: 20, fontWeight: '700', color: colors.text400, marginBottom: 6 },

  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
});
