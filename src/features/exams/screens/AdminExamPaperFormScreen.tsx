import React, {useEffect, useMemo, useState} from 'react';
import {ScrollView, Switch, View} from 'react-native';
import {useNavigation, useRoute, type RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTheme} from '../../../core/theme';
import {useLanguage} from '../../../core/i18n';
import {
  Screen,
  CustomHeader,
  CustomInput,
  Select,
  DatePicker,
  CustomButton,
  AppText,
  Spacer,
  Loader,
  EmptyState,
  Row,
} from '../../../shared/components';
import {
  useCreateAdminExamPaper,
  useUpdateAdminExamPaper,
  useAdminExamPaperDetail,
} from '../adminExamPapers.service';
import {useClasses} from '../../classes/classes.service';
import {useAcademicSessions} from '../academicSessions.service';
import type {AdminStackParamList} from '../../../navigation/types';
import type {CreateExamPaperInput, UpdateExamPaperInput, ExamPaperExamType} from '../../../shared/types/exam';

type Nav = NativeStackNavigationProp<AdminStackParamList>;

const EXAM_TYPES: ExamPaperExamType[] = [
  'UNIT_TEST', 'HALF_YEARLY', 'ANNUAL', 'PRACTICE',
  'MONTHLY_TEST', 'QUARTERLY', 'PRE_BOARD', 'OTHER',
];

const EXAM_TYPE_LABELS: Record<ExamPaperExamType, string> = {
  UNIT_TEST: 'Unit Test',
  HALF_YEARLY: 'Half Yearly',
  ANNUAL: 'Annual',
  PRACTICE: 'Practice',
  MONTHLY_TEST: 'Monthly Test',
  QUARTERLY: 'Quarterly',
  PRE_BOARD: 'Pre Board',
  OTHER: 'Other',
};

export function AdminExamPaperFormScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<AdminStackParamList, 'AdminExamPaperForm'>>();
  const {paperId} = route.params ?? {};

  const {data: paper, isLoading, isError, error, refetch} = useAdminExamPaperDetail(paperId ?? '');
  const {data: allClasses} = useClasses();
  const {data: sessions} = useAcademicSessions();
  const createMutation = useCreateAdminExamPaper();
  const updateMutation = useUpdateAdminExamPaper();

  const [title, setTitle] = useState('');
  const [examType, setExamType] = useState<ExamPaperExamType>('UNIT_TEST');
  const [academicSessionId, setAcademicSessionId] = useState('');
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examDate, setExamDate] = useState('');
  const [duration, setDuration] = useState('');
  const [totalMarks, setTotalMarks] = useState('');
  const [passingMarks, setPassingMarks] = useState('');
  const [instructions, setInstructions] = useState('');
  const [visibleToTeachers, setVisibleToTeachers] = useState(false);
  const [visibleToParents, setVisibleToParents] = useState(false);
  const [showAnswersToTeachers, setShowAnswersToTeachers] = useState(false);
  const [showAnswersToParents, setShowAnswersToParents] = useState(false);

  const [titleError, setTitleError] = useState<string | undefined>();
  const [classError, setClassError] = useState<string | undefined>();
  const [subjectError, setSubjectError] = useState<string | undefined>();
  const [sessionError, setSessionError] = useState<string | undefined>();
  const [examTypeError, setExamTypeError] = useState<string | undefined>();
  const [totalMarksError, setTotalMarksError] = useState<string | undefined>();
  const [passingMarksError, setPassingMarksError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | undefined>();

  useEffect(() => {
    if (!paperId && sessions && sessions.length > 0 && !academicSessionId) {
      const current = sessions.find(s => s.isCurrent);
      setAcademicSessionId(current?.id ?? sessions[0].id);
    }
  }, [sessions, paperId, academicSessionId]);

  useEffect(() => {
    if (paper) {
      setTitle(paper.title);
      setExamType(paper.examType);
      setAcademicSessionId(paper.academicSessionId);
      setClassId(paper.classId);
      setSectionId(paper.sectionId ?? '');
      setSubjectId(paper.subjectId);
      setExamDate(paper.examDate ?? '');
      setDuration(paper.duration != null ? String(paper.duration) : '');
      setTotalMarks(String(paper.totalMarks));
      setPassingMarks(String(paper.passingMarks));
      setInstructions(paper.instructions ?? '');
      setVisibleToTeachers(paper.visibleToTeachers);
      setVisibleToParents(paper.visibleToParents);
      setShowAnswersToTeachers(paper.showAnswersToTeachers);
      setShowAnswersToParents(paper.showAnswersToParents);
    }
  }, [paper]);

  const sessionOptions = useMemo(
    () => (sessions ?? []).map(s => ({label: s.name, value: s.id})),
    [sessions],
  );

  const selectedClass = (allClasses ?? []).find(c => c.id === classId);
  const classOptions = useMemo(
    () => (allClasses ?? []).map(c => ({label: c.name, value: c.id})),
    [allClasses],
  );
  const sectionOptions = useMemo(
    () => (selectedClass?.sections ?? []).map(s => ({label: s.name, value: s.id})),
    [selectedClass],
  );
  const subjectOptions = useMemo(
    () => (selectedClass?.subjects ?? []).map(s => ({label: s.name, value: s.id})),
    [selectedClass],
  );

  const examTypeOptions = useMemo(
    () => EXAM_TYPES.map(et => ({label: EXAM_TYPE_LABELS[et], value: et})),
    [],
  );

  const onChangeClass = (val: string): void => {
    setClassId(val);
    setSectionId('');
    setSubjectId('');
    setClassError(undefined);
  };

  const onSubmit = (): void => {
    setSubmitError(undefined);
    let hasError = false;

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 300) {
      setTitleError(t('myPapers_titleLengthError'));
      hasError = true;
    } else {
      setTitleError(undefined);
    }

    if (!paperId) {
      if (!academicSessionId) {
        setSessionError(t('common_fieldRequired', {field: t('myPapers_session')}));
        hasError = true;
      } else {
        setSessionError(undefined);
      }
      if (!classId) {
        setClassError(t('common_fieldRequired', {field: t('myPapers_class')}));
        hasError = true;
      }
      if (!subjectId) {
        setSubjectError(t('common_fieldRequired', {field: t('myPapers_subject')}));
        hasError = true;
      }
      if (!examType) {
        setExamTypeError(t('common_fieldRequired', {field: t('myPapers_examType')}));
        hasError = true;
      } else {
        setExamTypeError(undefined);
      }
    }

    const totalMarksNum = Number(totalMarks);
    const passingMarksNum = Number(passingMarks);
    if (!totalMarks || isNaN(totalMarksNum) || totalMarksNum <= 0) {
      setTotalMarksError(t('myPapers_totalMarksError'));
      hasError = true;
    } else {
      setTotalMarksError(undefined);
    }

    if (passingMarks === '' || isNaN(passingMarksNum) || passingMarksNum < 0 || passingMarksNum > totalMarksNum) {
      setPassingMarksError(t('myPapers_passingMarksError'));
      hasError = true;
    } else {
      setPassingMarksError(undefined);
    }

    if (hasError) return;

    const onError = (e: Error & {code?: string}): void => {
      if (e.code === 'SESSION_NOT_FOUND') {
        setSessionError(t('myPapers_sessionNotFound'));
      } else if (e.code === 'CLASS_NOT_FOUND') {
        setClassError(t('myPapers_classNotFound'));
      } else if (e.code === 'SUBJECT_NOT_FOUND') {
        setSubjectError(t('adminPapers_subjectNotFound'));
      } else if (e.code === 'SECTION_NOT_FOUND') {
        setSubmitError(t('adminPapers_sectionNotFound'));
      } else {
        setSubmitError(e.message);
      }
    };

    if (paperId) {
      if (!paper) return;
      const patch: UpdateExamPaperInput = {};
      if (trimmedTitle !== paper.title) patch.title = trimmedTitle;
      if (examType !== paper.examType) patch.examType = examType;
      if (examDate !== (paper.examDate ?? '')) patch.examDate = examDate || undefined;
      const durationNum = duration ? Number(duration) : undefined;
      if (durationNum !== (paper.duration ?? undefined)) patch.duration = durationNum;
      if (totalMarksNum !== paper.totalMarks) patch.totalMarks = totalMarksNum;
      if (passingMarksNum !== paper.passingMarks) patch.passingMarks = passingMarksNum;
      const trimmedInstructions = instructions.trim();
      if (trimmedInstructions !== (paper.instructions ?? '')) patch.instructions = trimmedInstructions || undefined;
      if (visibleToTeachers !== paper.visibleToTeachers) patch.visibleToTeachers = visibleToTeachers;
      if (visibleToParents !== paper.visibleToParents) patch.visibleToParents = visibleToParents;
      if (showAnswersToTeachers !== paper.showAnswersToTeachers) patch.showAnswersToTeachers = showAnswersToTeachers;
      if (showAnswersToParents !== paper.showAnswersToParents) patch.showAnswersToParents = showAnswersToParents;

      if (Object.keys(patch).length === 0) {
        navigation.goBack();
        return;
      }
      updateMutation.mutate({paperId, input: patch}, {onSuccess: () => navigation.goBack(), onError});
    } else {
      const input: CreateExamPaperInput = {
        title: trimmedTitle,
        examType,
        academicSessionId,
        classId,
        subjectId,
        totalMarks: totalMarksNum,
        passingMarks: passingMarksNum,
        ...(sectionId ? {sectionId} : {}),
        ...(examDate ? {examDate} : {}),
        ...(duration ? {duration: Number(duration)} : {}),
        ...(instructions.trim() ? {instructions: instructions.trim()} : {}),
        visibleToTeachers,
        visibleToParents,
        showAnswersToTeachers,
        showAnswersToParents,
      };
      createMutation.mutate(input, {onSuccess: () => navigation.goBack(), onError});
    }
  };

  if (paperId && isError) {
    return (
      <Screen padded={false}>
        <CustomHeader title={t('adminPapers_editTitle')} onBack={() => navigation.goBack()} />
        <EmptyState
          icon="warning"
          title={t('common_somethingWentWrong')}
          message={(error as {message?: string} | null)?.message ?? t('common_checkConnection')}
          actionLabel={t('common_retry')}
          onAction={() => refetch()}
        />
      </Screen>
    );
  }
  if (paperId && (isLoading || !paper)) {
    return (
      <Screen padded={false}>
        <CustomHeader title={t('adminPapers_editTitle')} onBack={() => navigation.goBack()} />
        <Loader message={t('common_loading')} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <CustomHeader
        title={paperId ? t('adminPapers_editTitle') : t('adminPapers_newTitle')}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{padding: theme.spacing.lg}}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <CustomInput
          label={t('common_title')}
          placeholder={t('myPapers_titlePlaceholder')}
          value={title}
          error={titleError}
          onChangeText={val => {
            setTitle(val);
            setTitleError(undefined);
          }}
          required
        />

        <Select
          label={t('myPapers_examType')}
          value={examType}
          options={examTypeOptions}
          onChange={val => {
            setExamType(val as ExamPaperExamType);
            setExamTypeError(undefined);
          }}
          error={examTypeError}
          required
        />

        {!paperId ? (
          <>
            <Select
              label={t('myPapers_session')}
              value={academicSessionId}
              options={sessionOptions}
              onChange={val => {
                setAcademicSessionId(val);
                setSessionError(undefined);
              }}
              error={sessionError}
              required
            />
            <Select
              label={t('myPapers_class')}
              value={classId}
              options={classOptions}
              onChange={onChangeClass}
              error={classError}
              required
            />
            {sectionOptions.length > 0 ? (
              <Select
                label={t('myPapers_section')}
                value={sectionId}
                options={[{label: t('common_none'), value: ''}, ...sectionOptions]}
                onChange={val => setSectionId(val)}
              />
            ) : null}
            <Select
              label={t('myPapers_subject')}
              value={subjectId}
              options={subjectOptions}
              onChange={val => {
                setSubjectId(val);
                setSubjectError(undefined);
              }}
              error={subjectError}
              required
            />
          </>
        ) : null}

        <DatePicker label={t('myPapers_examDate')} value={examDate} onChange={setExamDate} />

        <CustomInput
          label={t('myPapers_durationMin')}
          placeholder="60"
          value={duration}
          onChangeText={setDuration}
          keyboardType="numeric"
        />

        <CustomInput
          label={t('myPapers_totalMarks')}
          placeholder="100"
          value={totalMarks}
          error={totalMarksError}
          onChangeText={val => {
            setTotalMarks(val);
            setTotalMarksError(undefined);
          }}
          keyboardType="numeric"
          required
        />

        <CustomInput
          label={t('myPapers_passingMarks')}
          placeholder="33"
          value={passingMarks}
          error={passingMarksError}
          onChangeText={val => {
            setPassingMarks(val);
            setPassingMarksError(undefined);
          }}
          keyboardType="numeric"
          required
        />

        <CustomInput
          label={t('myPapers_instructions')}
          placeholder={t('myPapers_instructionsPlaceholder')}
          value={instructions}
          onChangeText={setInstructions}
          multiline
        />

        <Spacer size={theme.spacing.sm} />
        <AppText variant="bodyBold" style={{marginBottom: theme.spacing.sm}}>
          {t('myPapers_visibilitySection')}
        </AppText>

        <View style={{backgroundColor: theme.colors.surfaceVariant, borderRadius: theme.radius.md, padding: theme.spacing.md, marginBottom: theme.spacing.md}}>
          <Row justify="space-between" style={{paddingVertical: theme.spacing.xs}}>
            <AppText variant="body">{t('myPapers_visibleToTeachersLabel')}</AppText>
            <Switch value={visibleToTeachers} onValueChange={setVisibleToTeachers} />
          </Row>
          <Row justify="space-between" style={{paddingVertical: theme.spacing.xs}}>
            <AppText variant="body">{t('myPapers_visibleToParentsLabel')}</AppText>
            <Switch value={visibleToParents} onValueChange={setVisibleToParents} />
          </Row>
          <Row justify="space-between" style={{paddingVertical: theme.spacing.xs}}>
            <AppText variant="body">{t('myPapers_showAnswersTeachersLabel')}</AppText>
            <Switch value={showAnswersToTeachers} onValueChange={setShowAnswersToTeachers} />
          </Row>
          <Row justify="space-between" style={{paddingVertical: theme.spacing.xs}}>
            <AppText variant="body">{t('myPapers_showAnswersParentsLabel')}</AppText>
            <Switch value={showAnswersToParents} onValueChange={setShowAnswersToParents} />
          </Row>
        </View>

        {submitError ? (
          <AppText variant="caption" color="error" style={{marginBottom: theme.spacing.sm}}>
            {submitError}
          </AppText>
        ) : null}

        <CustomButton
          title={paperId ? t('myPapers_save') : t('myPapers_create')}
          onPress={onSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
        />
        <Spacer size={24} />
      </ScrollView>
    </Screen>
  );
}
