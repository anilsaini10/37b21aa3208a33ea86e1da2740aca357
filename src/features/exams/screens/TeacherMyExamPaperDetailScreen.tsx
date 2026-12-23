import React from 'react';
import {Alert, Image, RefreshControl, ScrollView, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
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
  Divider,
} from '../../../shared/components';
import {
  useMyExamPaperDetail,
  usePublishMyExamPaper,
  useUnpublishMyExamPaper,
  useArchiveMyExamPaper,
  useDeleteMyExamPaper,
  useDuplicateMyExamPaper,
  useDeleteQuestion,
} from '../teacherMyExamPapers.service';
import {ScreenNames} from '../../../navigation/ScreenNames';
import type {TeacherStackParamList} from '../../../navigation/types';
import type {QuestionPaperQuestion, ExamPaperStatus} from '../../../shared/types/exam';

type Nav = NativeStackNavigationProp<TeacherStackParamList>;

const STATUS_TONE: Record<ExamPaperStatus, 'warning' | 'success' | 'neutral'> = {
  DRAFT: 'warning',
  PUBLISHED: 'success',
  ARCHIVED: 'neutral',
};

export function TeacherMyExamPaperDetailScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const {paperId, title: routeTitle} = route.params as {paperId: string; title?: string};

  const {data, isLoading, isRefetching, isError, error, refetch} = useMyExamPaperDetail(paperId);

  const publishMut = usePublishMyExamPaper();
  const unpublishMut = useUnpublishMyExamPaper();
  const archiveMut = useArchiveMyExamPaper();
  const deleteMut = useDeleteMyExamPaper();
  const duplicateMut = useDuplicateMyExamPaper();
  const deleteQuestionMut = useDeleteQuestion();

  const isDraft = data?.status === 'DRAFT';
  const isPublished = data?.status === 'PUBLISHED';
  const isArchived = data?.status === 'ARCHIVED';

  const anyMutating =
    publishMut.isPending ||
    unpublishMut.isPending ||
    archiveMut.isPending ||
    deleteMut.isPending ||
    duplicateMut.isPending ||
    deleteQuestionMut.isPending;

  const handlePublish = () => {
    Alert.alert(t('myPapers_publish'), t('myPapers_publishConfirm'), [
      {text: t('common_cancel'), style: 'cancel'},
      {text: t('myPapers_publish'), onPress: () => publishMut.mutate(paperId)},
    ]);
  };

  const handleUnpublish = () => unpublishMut.mutate(paperId);
  const handleArchive = () => archiveMut.mutate(paperId);
  const handleDuplicate = () => duplicateMut.mutate({paperId});

  const handleDelete = () => {
    Alert.alert(t('common_confirmDelete'), t('myPapers_deleteConfirm'), [
      {text: t('common_cancel'), style: 'cancel'},
      {
        text: t('common_delete'),
        style: 'destructive',
        onPress: () => deleteMut.mutate(paperId, {onSuccess: () => navigation.goBack()}),
      },
    ]);
  };

  const handleDeleteQuestion = (questionId: string) => {
    Alert.alert(t('myPapers_deleteQuestion'), t('myPapers_deleteQuestionConfirm'), [
      {text: t('common_cancel'), style: 'cancel'},
      {
        text: t('common_delete'),
        style: 'destructive',
        onPress: () => deleteQuestionMut.mutate({paperId, questionId}),
      },
    ]);
  };

  const styles = useThemedStyles(t2 => ({
    content: {padding: t2.spacing.lg, flexGrow: 1},
    infoCard: {marginBottom: t2.spacing.md},
    infoRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      paddingVertical: t2.spacing.xs,
    },
    actionRow: {marginBottom: t2.spacing.md},
    questionCard: {marginBottom: t2.spacing.sm},
    questionHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'flex-start' as const,
      marginBottom: t2.spacing.xs,
    },
    optionRow: {
      flexDirection: 'row' as const,
      alignItems: 'flex-start' as const,
      paddingVertical: t2.spacing.xs,
      paddingHorizontal: t2.spacing.sm,
      borderRadius: t2.radius.sm,
      marginBottom: 2,
    },
    optionCorrect: {
      backgroundColor: `${t2.colors.success}18`,
    },
    optionLabel: {
      fontWeight: '700' as const,
      marginRight: t2.spacing.sm,
      minWidth: 20,
    },
    image: {
      width: '100%' as const,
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
    visibilityBox: {
      backgroundColor: t2.colors.surfaceVariant,
      borderRadius: t2.radius.md,
      padding: t2.spacing.md,
      marginBottom: t2.spacing.md,
    },
    questionActions: {
      flexDirection: 'row' as const,
      justifyContent: 'flex-end' as const,
      marginTop: t2.spacing.sm,
      gap: t2.spacing.sm,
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

  const renderVisibilityRow = (label: string, enabled: boolean) => (
    <Row gap={4} style={{paddingVertical: theme.spacing.xs}}>
      <Icon name={enabled ? 'check' : 'close'} size={14} color={enabled ? theme.colors.success : theme.colors.textMuted} />
      <AppText variant="body" color={enabled ? 'text' : 'textMuted'}>{label}</AppText>
    </Row>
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
            const isCorrect = q.correctAnswer === opt.label;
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

      {q.correctAnswer && !q.options ? (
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

      {isDraft ? (
        <View style={styles.questionActions}>
          <CustomButton
            title={t('myPapers_editQuestion')}
            variant="outline"
            iconLeft="edit"
            size="sm"
            onPress={() =>
              navigation.navigate(ScreenNames.TeacherQuestionForm, {paperId, questionId: q.id})
            }
          />
          <CustomButton
            title={t('common_delete')}
            variant="danger"
            iconLeft="delete"
            size="sm"
            loading={deleteQuestionMut.isPending}
            onPress={() => handleDeleteQuestion(q.id)}
          />
        </View>
      ) : null}
    </CustomCard>
  );

  return (
    <Screen padded={false}>
      <CustomHeader title={routeTitle ?? t('questionPapers_detailTitle')} onBack={() => navigation.goBack()} />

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
          {/* Paper info card */}
          <CustomCard style={styles.infoCard}>
            <Row gap={theme.spacing.sm} style={{marginBottom: theme.spacing.sm}}>
              <Badge label={data.status} tone={STATUS_TONE[data.status]} />
            </Row>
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
            {data.duration != null ? renderInfoRow(t('questionPapers_durationLabel'), t('questionPapers_durationMinutes', {min: data.duration})) : null}
            {renderInfoRow(t('questionPapers_totalQuestions'), String(data.questionCount))}
            {data.examDate ? renderInfoRow(t('questionPapers_examDate'), data.examDate) : null}
          </CustomCard>

          {/* Visibility settings */}
          <View style={styles.visibilityBox}>
            <AppText variant="label" color="textSecondary" style={{marginBottom: theme.spacing.xs}}>
              {t('myPapers_visibility')}
            </AppText>
            {renderVisibilityRow(t('myPapers_visibleToTeachers'), data.visibleToTeachers)}
            {renderVisibilityRow(t('myPapers_visibleToParents'), data.visibleToParents)}
            {renderVisibilityRow(t('myPapers_showAnswersTeachers'), data.showAnswersToTeachers)}
            {renderVisibilityRow(t('myPapers_showAnswersParents'), data.showAnswersToParents)}
          </View>

          {/* Action buttons */}
          <Row gap={theme.spacing.sm} wrap style={[styles.actionRow, {rowGap: theme.spacing.sm}]}>
            {isDraft ? (
              <>
                <CustomButton
                  title={t('myPapers_edit')}
                  variant="outline"
                  iconLeft="edit"
                  onPress={() => navigation.navigate(ScreenNames.TeacherMyExamPaperForm, {paperId})}
                  disabled={anyMutating}
                />
                <CustomButton
                  title={t('myPapers_publish')}
                  variant="primary"
                  iconLeft="check"
                  onPress={handlePublish}
                  loading={publishMut.isPending}
                  disabled={anyMutating}
                />
                <CustomButton
                  title={t('common_delete')}
                  variant="danger"
                  iconLeft="delete"
                  onPress={handleDelete}
                  loading={deleteMut.isPending}
                  disabled={anyMutating}
                />
              </>
            ) : null}
            {isPublished ? (
              <>
                <CustomButton
                  title={t('myPapers_unpublish')}
                  variant="outline"
                  iconLeft="back"
                  onPress={handleUnpublish}
                  loading={unpublishMut.isPending}
                  disabled={anyMutating}
                />
                <CustomButton
                  title={t('myPapers_archive')}
                  variant="outline"
                  onPress={handleArchive}
                  loading={archiveMut.isPending}
                  disabled={anyMutating}
                />
                <CustomButton
                  title={t('myPapers_duplicate')}
                  variant="outline"
                  iconLeft="copy"
                  onPress={handleDuplicate}
                  loading={duplicateMut.isPending}
                  disabled={anyMutating}
                />
              </>
            ) : null}
            {isArchived ? (
              <>
                <CustomButton
                  title={t('myPapers_duplicate')}
                  variant="outline"
                  iconLeft="copy"
                  onPress={handleDuplicate}
                  loading={duplicateMut.isPending}
                  disabled={anyMutating}
                />
                <CustomButton
                  title={t('common_delete')}
                  variant="danger"
                  iconLeft="delete"
                  onPress={handleDelete}
                  loading={deleteMut.isPending}
                  disabled={anyMutating}
                />
              </>
            ) : null}
          </Row>

          {/* Instructions */}
          {data.instructions ? (
            <View style={styles.instructionsBox}>
              <AppText variant="label" color="textSecondary" style={{marginBottom: theme.spacing.xs}}>
                {t('questionPapers_instructions')}
              </AppText>
              <AppText variant="body">{data.instructions}</AppText>
            </View>
          ) : null}

          {/* Questions */}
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

          {isDraft ? (
            <>
              <Spacer size={theme.spacing.sm} />
              <CustomButton
                title={t('myPapers_addQuestion')}
                variant="primary"
                iconLeft="add"
                onPress={() => navigation.navigate(ScreenNames.TeacherQuestionForm, {paperId})}
              />
            </>
          ) : null}

          <Spacer size={24} />
        </ScrollView>
      )}
    </Screen>
  );
}
