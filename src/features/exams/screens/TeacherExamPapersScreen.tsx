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
import {useTeacherExamPapers} from '../teacherExamPapers.service';
import {useTeacherClasses} from '../../teacher/teacherClasses.service';
import {ScreenNames} from '../../../navigation/ScreenNames';
import type {TeacherStackParamList} from '../../../navigation/types';
import type {TeacherQuestionPaperListItem} from '../../../shared/types/exam';
import type {SelectOption} from '../../../shared/types';

type Nav = NativeStackNavigationProp<TeacherStackParamList>;

export function TeacherExamPapersScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [classId, setClassId] = useState<string | undefined>();
  const [subjectId, setSubjectId] = useState<string | undefined>();

  const {data: classesData} = useTeacherClasses();

  const classOptions = useMemo<SelectOption[]>(() => {
    const opts: SelectOption[] = [{label: t('questionPapers_allClasses'), value: ''}];
    (classesData ?? []).forEach(c => opts.push({label: c.className, value: c.classId}));
    return opts;
  }, [classesData, t]);

  const subjectOptions = useMemo<SelectOption[]>(() => {
    const opts: SelectOption[] = [{label: t('questionPapers_allSubjects'), value: ''}];
    if (classId && classesData) {
      const cls = classesData.find(c => c.classId === classId);
      cls?.mySubjects.forEach(s => opts.push({label: s.subjectName, value: s.subjectId}));
    } else if (classesData) {
      const seen = new Set<string>();
      classesData.forEach(c =>
        c.mySubjects.forEach(s => {
          if (!seen.has(s.subjectId)) {
            seen.add(s.subjectId);
            opts.push({label: s.subjectName, value: s.subjectId});
          }
        }),
      );
    }
    return opts;
  }, [classesData, classId, t]);

  const params = useMemo(
    () => ({
      page,
      pageSize: 15,
      ...(search ? {search} : {}),
      ...(classId ? {classId} : {}),
      ...(subjectId ? {subjectId} : {}),
    }),
    [page, search, classId, subjectId],
  );

  const {data, isLoading, isRefetching, isError, error, refetch} = useTeacherExamPapers(params);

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

  const styles = useThemedStyles(t2 => ({
    content: {padding: t2.spacing.lg, flexGrow: 1},
    filterRow: {
      flexDirection: 'row',
      columnGap: t2.spacing.sm,
      marginBottom: t2.spacing.sm,
    },
    filterItem: {flex: 1, marginBottom: 0},
    card: {marginBottom: t2.spacing.sm},
    metaRow: {marginTop: t2.spacing.xs},
  }));

  const examTypeLabel = (type: string): string => {
    const map: Record<string, string> = {
      HALF_YEARLY: t('questionPapers_halfYearly'),
      QUARTERLY: t('questionPapers_quarterly'),
      ANNUAL: t('questionPapers_annual'),
      UNIT_TEST: t('questionPapers_unitTest'),
      PRACTICE: t('questionPapers_practice'),
    };
    return map[type] ?? type.replace(/_/g, ' ');
  };

  const renderCard = (item: TeacherQuestionPaperListItem) => (
    <CustomCard
      key={item.id}
      style={styles.card}
      onPress={() =>
        navigation.navigate(ScreenNames.TeacherExamPaperDetail, {paperId: item.id, title: item.title})
      }>
      <AppText variant="bodyBold" numberOfLines={2}>
        {item.title}
      </AppText>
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
          <AppText variant="label" color="textMuted">
            {item.examDate}
          </AppText>
        </Row>
      ) : null}
      <Spacer size={theme.spacing.xs} />
      <Row gap={theme.spacing.sm} wrap style={{rowGap: theme.spacing.xs}}>
        <Badge label={examTypeLabel(item.examType)} tone="primary" />
        <Badge label={t('questionPapers_totalMarks', {marks: item.totalMarks})} tone="neutral" />
        <Badge label={t('questionPapers_questionsCount', {count: item.questionCount})} tone="info" />
        {item.duration ? (
          <Badge label={t('questionPapers_duration', {min: item.duration})} tone="neutral" />
        ) : null}
      </Row>
    </CustomCard>
  );

  return (
    <Screen padded={false}>
      <CustomHeader title={t('questionPapers_title')} onBack={() => navigation.goBack()} />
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

        {isError ? (
          <EmptyState
            icon="warning"
            title={t('common_somethingWentWrong')}
            message={(error as {message?: string} | null)?.message ?? t('common_checkConnection')}
            actionLabel={t('common_retry')}
            onAction={() => refetch()}
          />
        ) : isLoading || !data ? (
          <Loader message={t('questionPapers_loading')} />
        ) : data?.items?.length === 0 ? (
          <EmptyState
            icon="exam"
            title={t('questionPapers_noItems')}
            message={t('questionPapers_noItemsMessage')}
          />
        ) : (
          <>
            {data?.items?.map(renderCard)}
            <Pagination page={data?.page} totalPages={data?.totalPages} onChange={setPage} />
          </>
        )}
        <Spacer size={24} />
      </ScrollView>
    </Screen>
  );
}
