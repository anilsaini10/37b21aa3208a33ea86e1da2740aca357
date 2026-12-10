import React, {useCallback, useMemo, useState} from 'react';
import {RefreshControl, ScrollView} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTheme, useThemedStyles} from '../../../core/theme';
import {useLanguage} from '../../../core/i18n';
import {
  Screen,
  CustomHeader,
  CustomCard,
  ChildSwitcher,
  AppText,
  Badge,
  Icon,
  Row,
  Spacer,
  Loader,
  EmptyState,
  Pagination,
} from '../../../shared/components';
import {useParentProfile} from '../../parent/parentStudents.service';
import {useParentExamPapers} from '../parentExamPapers.service';
import {ScreenNames} from '../../../navigation/ScreenNames';
import type {ParentStackParamList} from '../../../navigation/types';
import type {ParentQuestionPaperListItem} from '../../../shared/types/exam';

type Nav = NativeStackNavigationProp<ParentStackParamList>;

export function ParentExamPapersScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();
  const {data: profile, isLoading: isProfileLoading} = useParentProfile();
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const children = profile?.children ?? [];
  const child = children.find(c => c.id === activeChildId) ?? children[0];
  const childId = child?.id ?? '';

  const params = useMemo(() => ({studentId: childId, page, pageSize: 15}), [childId, page]);
  const {data, isLoading, isRefetching, isError, error, refetch} = useParentExamPapers(params);

  const handleChildChange = useCallback((id: string) => {
    setActiveChildId(id);
    setPage(1);
  }, []);

  const styles = useThemedStyles(t2 => ({
    content: {padding: t2.spacing.lg, flexGrow: 1},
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

  const renderCard = (item: ParentQuestionPaperListItem) => (
    <CustomCard
      key={item.id}
      style={styles.card}
      onPress={() =>
        navigation.navigate(ScreenNames.ParentExamPaperDetail, {paperId: item.id, title: item.title})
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

  if (isProfileLoading || !profile) {
    return (
      <Screen padded={false}>
        <CustomHeader title={t('questionPapers_title')} onBack={() => navigation.goBack()} />
        <Loader message={t('questionPapers_loading')} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <CustomHeader title={t('questionPapers_title')} onBack={() => navigation.goBack()} />
      <ChildSwitcher children={children} activeChildId={childId} onSelect={handleChildChange} />
      {!child ? (
        <EmptyState icon="exam" title={t('childProfile_noChildrenTitle')} message={t('childProfile_noChildrenMessage')} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}>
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
          ) : data.items.length === 0 ? (
            <EmptyState
              icon="exam"
              title={t('questionPapers_noItems')}
              message={t('questionPapers_noItemsMessage')}
            />
          ) : (
            <>
              {data.items.map(renderCard)}
              <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
            </>
          )}
          <Spacer size={24} />
        </ScrollView>
      )}
    </Screen>
  );
}
