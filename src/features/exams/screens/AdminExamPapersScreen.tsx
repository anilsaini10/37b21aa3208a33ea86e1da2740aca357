import React, {useCallback, useMemo, useState} from 'react';
import {RefreshControl, ScrollView, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTheme, useThemedStyles} from '../../../core/theme';
import {useLanguage} from '../../../core/i18n';
import {
  Screen,
  CustomHeader,
  CustomCard,
  CustomButton,
  AppText,
  Badge,
  Icon,
  Row,
  Spacer,
  Loader,
  EmptyState,
  SearchBar,
  Pagination,
  Select,
} from '../../../shared/components';
import {useAdminExamPapers} from '../adminExamPapers.service';
import {useClasses} from '../../classes/classes.service';
import {ScreenNames} from '../../../navigation/ScreenNames';
import type {AdminStackParamList} from '../../../navigation/types';
import type {AdminExamPaperListItem, ExamPaperStatus, ExamPaperExamType} from '../../../shared/types/exam';
import type {SelectOption} from '../../../shared/types';

type Nav = NativeStackNavigationProp<AdminStackParamList>;

const STATUS_OPTIONS: ExamPaperStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];
const EXAM_TYPE_OPTIONS: ExamPaperExamType[] = [
  'UNIT_TEST', 'HALF_YEARLY', 'ANNUAL', 'PRACTICE',
  'MONTHLY_TEST', 'QUARTERLY', 'PRE_BOARD', 'OTHER',
];

export function AdminExamPapersScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [classId, setClassId] = useState<string | undefined>();
  const [subjectId, setSubjectId] = useState<string | undefined>();
  const [status, setStatus] = useState<ExamPaperStatus | undefined>();
  const [examType, setExamType] = useState<ExamPaperExamType | undefined>();

  const {data: classesData} = useClasses();

  const classOptions = useMemo<SelectOption[]>(() => {
    const opts: SelectOption[] = [{label: t('questionPapers_allClasses'), value: ''}];
    (classesData ?? []).forEach(c => opts.push({label: c.name, value: c.id}));
    return opts;
  }, [classesData, t]);

  const subjectOptions = useMemo<SelectOption[]>(() => {
    const opts: SelectOption[] = [{label: t('questionPapers_allSubjects'), value: ''}];
    if (classId && classesData) {
      const cls = classesData.find(c => c.id === classId);
      cls?.subjects.forEach(s => opts.push({label: s.name, value: s.id}));
    } else if (classesData) {
      const seen = new Set<string>();
      classesData.forEach(c =>
        c.subjects.forEach(s => {
          if (!seen.has(s.id)) {
            seen.add(s.id);
            opts.push({label: s.name, value: s.id});
          }
        }),
      );
    }
    return opts;
  }, [classesData, classId, t]);

  const statusOptions = useMemo<SelectOption[]>(() => {
    const opts: SelectOption[] = [{label: t('myPapers_allStatuses'), value: ''}];
    const labels: Record<ExamPaperStatus, string> = {
      DRAFT: t('myPapers_draft'),
      PUBLISHED: t('myPapers_published'),
      ARCHIVED: t('myPapers_archived'),
    };
    STATUS_OPTIONS.forEach(s => opts.push({label: labels[s], value: s}));
    return opts;
  }, [t]);

  const examTypeLabel = (type: string): string => {
    const map: Record<string, string> = {
      HALF_YEARLY: t('questionPapers_halfYearly'),
      QUARTERLY: t('questionPapers_quarterly'),
      ANNUAL: t('questionPapers_annual'),
      UNIT_TEST: t('questionPapers_unitTest'),
      PRACTICE: t('questionPapers_practice'),
      MONTHLY_TEST: t('myPapers_monthlyTest'),
      PRE_BOARD: t('myPapers_preBoard'),
      OTHER: t('myPapers_other'),
    };
    return map[type] ?? type.replace(/_/g, ' ');
  };

  const examTypeOptions = useMemo<SelectOption[]>(() => {
    const opts: SelectOption[] = [{label: t('myPapers_allExamTypes'), value: ''}];
    EXAM_TYPE_OPTIONS.forEach(et => opts.push({label: examTypeLabel(et), value: et}));
    return opts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  const params = useMemo(
    () => ({
      page,
      pageSize: 15,
      ...(search ? {search} : {}),
      ...(classId ? {classId} : {}),
      ...(subjectId ? {subjectId} : {}),
      ...(status ? {status} : {}),
      ...(examType ? {examType} : {}),
    }),
    [page, search, classId, subjectId, status, examType],
  );

  const {data, isLoading, isRefetching, isError, error, refetch} = useAdminExamPapers(params);

  const handleSearchChange = useCallback((text: string) => {
    setSearch(text);
    setPage(1);
  }, []);

  const handleClassChange = useCallback((val: string) => {
    setClassId(val || undefined);
    setSubjectId(undefined);
    setPage(1);
  }, []);

  const handleSubjectChange = useCallback((val: string) => {
    setSubjectId(val || undefined);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((val: string) => {
    setStatus((val as ExamPaperStatus) || undefined);
    setPage(1);
  }, []);

  const handleExamTypeChange = useCallback((val: string) => {
    setExamType((val as ExamPaperExamType) || undefined);
    setPage(1);
  }, []);

  const statusTone = (s: ExamPaperStatus): 'warning' | 'success' | 'neutral' => {
    if (s === 'DRAFT') return 'warning';
    if (s === 'PUBLISHED') return 'success';
    return 'neutral';
  };

  const statusLabel = (s: ExamPaperStatus): string => {
    const labels: Record<ExamPaperStatus, string> = {
      DRAFT: t('myPapers_draft'),
      PUBLISHED: t('myPapers_published'),
      ARCHIVED: t('myPapers_archived'),
    };
    return labels[s] ?? s;
  };

  const styles = useThemedStyles(t2 => ({
    content: {padding: t2.spacing.lg, flexGrow: 1},
    filterRow: {
      flexDirection: 'row' as const,
      columnGap: t2.spacing.sm,
      marginBottom: t2.spacing.sm,
    },
    filterItem: {flex: 1, marginBottom: 0},
    card: {marginBottom: t2.spacing.sm},
    metaRow: {marginTop: t2.spacing.xs},
  }));

  const renderCard = (item: AdminExamPaperListItem) => (
    <CustomCard
      key={item.id}
      style={styles.card}
      onPress={() =>
        navigation.navigate(ScreenNames.AdminExamPaperDetail, {paperId: item.id, title: item.title})
      }>
      <Row justify="space-between" style={{alignItems: 'flex-start'}}>
        <AppText variant="bodyBold" numberOfLines={2} style={{flex: 1, marginRight: theme.spacing.sm}}>
          {item.title}
        </AppText>
        <Badge label={statusLabel(item.status)} tone={statusTone(item.status)} />
      </Row>
      {item.exam ? (
        <Row gap={4} style={styles.metaRow}>
          <Icon name="exam" size={13} color={theme.colors.textMuted} />
          <AppText variant="label" color="textMuted">{item.exam.title}</AppText>
        </Row>
      ) : null}
      <Row gap={4} style={styles.metaRow}>
        <Icon name="class" size={13} color={theme.colors.textMuted} />
        <AppText variant="label" color="textMuted">
          {item.className}
          {item.sectionName ? ` - ${item.sectionName}` : ''} · {item.subjectName}
        </AppText>
      </Row>
      {item.examDate ? (
        <Row gap={4} style={styles.metaRow}>
          <Icon name="calendar" size={13} color={theme.colors.textMuted} />
          <AppText variant="label" color="textMuted">{item.examDate}</AppText>
        </Row>
      ) : null}
      <Row gap={4} style={styles.metaRow}>
        <Icon name="profile" size={13} color={theme.colors.textMuted} />
        <AppText variant="label" color="textMuted">{item.createdBy.name}</AppText>
      </Row>
      <Spacer size={theme.spacing.xs} />
      <Row gap={theme.spacing.sm} wrap style={{rowGap: theme.spacing.xs}}>
        <Badge label={examTypeLabel(item.examType)} tone="primary" />
        <Badge label={t('questionPapers_totalMarks', {marks: item.totalMarks})} tone="neutral" />
        <Badge label={t('questionPapers_questionsCount', {count: item.questionCount})} tone="info" />
        {item.duration ? (
          <Badge label={t('questionPapers_duration', {min: item.duration})} tone="neutral" />
        ) : null}
      </Row>
      {(item.visibleToTeachers || item.visibleToParents) ? (
        <Row gap={theme.spacing.xs} style={styles.metaRow}>
          <Icon name="eye" size={13} color={theme.colors.textMuted} />
          {item.visibleToTeachers ? (
            <Badge label={t('myPapers_visibleTeachers')} tone="info" />
          ) : null}
          {item.visibleToParents ? (
            <Badge label={t('myPapers_visibleParents')} tone="info" />
          ) : null}
        </Row>
      ) : null}
    </CustomCard>
  );

  return (
    <Screen padded={false}>
      <CustomHeader title={t('adminPapers_title')} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}>
        <SearchBar
          value={search}
          onChangeText={handleSearchChange}
          placeholder={t('questionPapers_searchPlaceholder')}
        />
        <Spacer size={theme.spacing.sm} />
        <View style={styles.filterRow}>
          <Select
            value={classId ?? ''}
            options={classOptions}
            placeholder={t('questionPapers_allClasses')}
            onChange={handleClassChange}
            style={styles.filterItem}
          />
          <Select
            value={subjectId ?? ''}
            options={subjectOptions}
            placeholder={t('questionPapers_allSubjects')}
            onChange={handleSubjectChange}
            style={styles.filterItem}
          />
        </View>
        <View style={styles.filterRow}>
          <Select
            value={status ?? ''}
            options={statusOptions}
            placeholder={t('myPapers_allStatuses')}
            onChange={handleStatusChange}
            style={styles.filterItem}
          />
          <Select
            value={examType ?? ''}
            options={examTypeOptions}
            placeholder={t('myPapers_allExamTypes')}
            onChange={handleExamTypeChange}
            style={styles.filterItem}
          />
        </View>
        <CustomButton
          title={t('adminPapers_createNew')}
          variant="primary"
          iconLeft="add"
          onPress={() => navigation.navigate(ScreenNames.AdminExamPaperForm, {})}
        />
        <Spacer size={theme.spacing.sm} />

        {isError ? (
          <EmptyState
            icon="warning"
            title={t('common_somethingWentWrong')}
            message={(error as {message?: string} | null)?.message ?? t('common_checkConnection')}
            actionLabel={t('common_retry')}
            onAction={() => refetch()}
          />
        ) : isLoading || !data ? (
          <Loader message={t('adminPapers_loading')} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon="exam"
            title={t('adminPapers_noItems')}
            message={t('adminPapers_noItemsMessage')}
          />
        ) : (
          <>
            {data.items.map(renderCard)}
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
        <Spacer size={24} />
      </ScrollView>
    </Screen>
  );
}
