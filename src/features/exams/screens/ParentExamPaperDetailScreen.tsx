import React, {useCallback, useState} from 'react';
import {Image, RefreshControl, ScrollView, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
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
  Divider,
} from '../../../shared/components';
import {useParentProfile} from '../../parent/parentStudents.service';
import {useParentExamPaperDetail} from '../parentExamPapers.service';
import type {ParentStackParamList} from '../../../navigation/types';
import type {QuestionPaperQuestion} from '../../../shared/types/exam';

type Nav = NativeStackNavigationProp<ParentStackParamList>;

export function ParentExamPaperDetailScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const {paperId, title: routeTitle} = route.params as {paperId: string; title?: string};

  const {data: profile, isLoading: isProfileLoading} = useParentProfile();
  const [activeChildId, setActiveChildId] = useState<string | null>(null);

  const children = profile?.children ?? [];
  const child = children.find(c => c.id === activeChildId) ?? children[0];
  const childId = child?.id ?? '';

  const {data, isLoading, isRefetching, isError, error, refetch} = useParentExamPaperDetail(paperId, childId);

  const handleChildChange = useCallback((id: string) => {
    setActiveChildId(id);
  }, []);

  const styles = useThemedStyles(t2 => ({
    content: {padding: t2.spacing.lg, flexGrow: 1},
    infoCard: {marginBottom: t2.spacing.md},
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: t2.spacing.xs,
    },
    questionCard: {marginBottom: t2.spacing.sm},
    questionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: t2.spacing.xs,
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: t2.spacing.xs,
      paddingHorizontal: t2.spacing.sm,
      borderRadius: t2.radius.sm,
      marginBottom: 2,
    },
    optionCorrect: {
      backgroundColor: `${t2.colors.success}18`,
    },
    optionLabel: {
      fontWeight: '700',
      marginRight: t2.spacing.sm,
      minWidth: 20,
    },
    image: {
      width: '100%',
      height: 200,
      borderRadius: t2.radius.md,
      marginTop: t2.spacing.sm,
    },
    instructionsBox: {
      backgroundColor: t2.colors.surfaceVariant,
      borderRadius: t2.radius.md,
      padding: t2.spacing.md,
      marginBottom: t2.spacing.md,
    },
    answerBox: {
      backgroundColor: t2.colors.surfaceVariant,
      borderRadius: t2.radius.sm,
      padding: t2.spacing.sm,
      marginTop: t2.spacing.xs,
    },
  }));

  const questionTypeLabel = (type: string): string => {
    const map: Record<string, string> = {
      MCQ: t('questionPapers_mcq'),
      SHORT_ANSWER: t('questionPapers_shortAnswer'),
      LONG_ANSWER: t('questionPapers_longAnswer'),
      TRUE_FALSE: t('questionPapers_trueFalse'),
      FILL_IN_THE_BLANK: t('questionPapers_fillBlank'),
    };
    return map[type] ?? type.replace(/_/g, ' ');
  };

  const renderInfoRow = (label: string, value: string) => (
    <View style={styles.infoRow}>
      <AppText variant="label" color="textSecondary">{label}</AppText>
      <AppText variant="body">{value}</AppText>
    </View>
  );

  const renderQuestion = (q: QuestionPaperQuestion, idx: number) => (
    <CustomCard key={q.id} style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <View style={{flex: 1}}>
          <AppText variant="bodyBold">
            {t('questionPapers_questionNumber', {num: q.sequenceNo || idx + 1})}
          </AppText>
        </View>
        <Row gap={theme.spacing.xs}>
          <Badge label={questionTypeLabel(q.questionType)} tone="primary" />
          <Badge label={t('questionPapers_marksValue', {marks: q.marks})} tone="neutral" />
        </Row>
      </View>
      <AppText variant="body" style={{marginTop: theme.spacing.xs}}>
        {q.questionText}
      </AppText>

      {q.imageUrl ? (
        <Image source={{uri: q.imageUrl}} style={styles.image} resizeMode="contain" />
      ) : null}

      {q.options && q.options.length > 0 ? (
        <View style={{marginTop: theme.spacing.sm}}>
          {q.options.map(opt => {
            const isCorrect = data?.showAnswers && q.correctAnswer === opt.label;
            return (
              <View
                key={opt.label}
                style={[styles.optionRow, isCorrect ? styles.optionCorrect : null]}>
                <AppText variant="bodyBold" style={styles.optionLabel} color={isCorrect ? 'success' : 'text'}>
                  {opt.label}.
                </AppText>
                <AppText variant="body" color={isCorrect ? 'success' : 'text'} style={{flex: 1}}>
                  {opt.text}
                </AppText>
                {isCorrect ? <Icon name="check" size={16} color={theme.colors.success} /> : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {q.correctAnswer && !q.options && data?.showAnswers ? (
        <View style={styles.answerBox}>
          <AppText variant="label" color="success">
            {t('questionPapers_answer')}:
          </AppText>
          <AppText variant="body">{q.correctAnswer}</AppText>
        </View>
      ) : null}

      {q.negativeMarks > 0 ? (
        <AppText variant="caption" color="error" style={{marginTop: theme.spacing.xs}}>
          {t('questionPapers_negativeMarks', {marks: q.negativeMarks})}
        </AppText>
      ) : null}
    </CustomCard>
  );

  if (isProfileLoading || !profile) {
    return (
      <Screen padded={false}>
        <CustomHeader title={routeTitle ?? t('questionPapers_detailTitle')} onBack={() => navigation.goBack()} />
        <Loader message={t('questionPapers_loadingDetail')} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <CustomHeader title={routeTitle ?? t('questionPapers_detailTitle')} onBack={() => navigation.goBack()} />
      <ChildSwitcher children={children} activeChildId={childId} onSelect={handleChildChange} />

      {isError ? (
        <EmptyState
          icon="warning"
          title={t('common_somethingWentWrong')}
          message={(error as {message?: string} | null)?.message ?? t('common_checkConnection')}
          actionLabel={t('common_retry')}
          onAction={() => refetch()}
        />
      ) : isLoading || !data ? (
        <Loader message={t('questionPapers_loadingDetail')} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}>
          <CustomCard style={styles.infoCard}>
            <AppText variant="h3">{data.title}</AppText>
            {data.exam ? (
              <AppText variant="caption" color="textSecondary" style={{marginTop: theme.spacing.xs}}>
                {data.exam.title}
              </AppText>
            ) : null}
            <Spacer size={theme.spacing.sm} />
            <Row gap={theme.spacing.sm} wrap style={{rowGap: theme.spacing.xs}}>
              <Badge label={data.className + (data.sectionName ? ` - ${data.sectionName}` : '')} tone="primary" />
              <Badge label={data.subjectName} tone="info" />
              <Badge label={data.sessionName} tone="neutral" />
            </Row>
            <Spacer size={theme.spacing.sm} />
            <Divider />
            {renderInfoRow(t('questionPapers_totalMarksLabel'), String(data.totalMarks))}
            {renderInfoRow(t('questionPapers_passingMarks'), String(data.passingMarks))}
            {renderInfoRow(t('questionPapers_durationLabel'), t('questionPapers_durationMinutes', {min: data.duration}))}
            {renderInfoRow(t('questionPapers_totalQuestions'), String(data.questionCount))}
            {data.examDate ? renderInfoRow(t('questionPapers_examDate'), data.examDate) : null}
            {data.showAnswers ? (
              <Row gap={4} style={{marginTop: theme.spacing.xs}}>
                <Icon name="check" size={14} color={theme.colors.success} />
                <AppText variant="caption" color="success">{t('questionPapers_answersVisible')}</AppText>
              </Row>
            ) : null}
          </CustomCard>

          {data.instructions ? (
            <View style={styles.instructionsBox}>
              <AppText variant="label" color="textSecondary" style={{marginBottom: theme.spacing.xs}}>
                {t('questionPapers_instructions')}
              </AppText>
              <AppText variant="body">{data.instructions}</AppText>
            </View>
          ) : null}

          <AppText variant="bodyBold" style={{marginBottom: theme.spacing.sm}}>
            {t('questionPapers_questionsHeading', {count: data.questionCount})}
          </AppText>

          {data.questions.length === 0 ? (
            <EmptyState
              icon="exam"
              title={t('questionPapers_noQuestions')}
              message={t('questionPapers_noQuestionsMessage')}
            />
          ) : (
            data.questions.map((q, i) => renderQuestion(q, i))
          )}
          <Spacer size={24} />
        </ScrollView>
      )}
    </Screen>
  );
}
