import React, {useEffect, useState} from 'react';
import {Pressable, ScrollView, View} from 'react-native';
import {useNavigation, useRoute, type RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTheme} from '../../../core/theme';
import {useLanguage} from '../../../core/i18n';
import {
  Screen,
  CustomHeader,
  CustomInput,
  Select,
  CustomButton,
  AppText,
  Spacer,
  Loader,
  EmptyState,
  Row,
  Icon,
} from '../../../shared/components';
import {useAdminAddQuestion, useAdminUpdateQuestion, useAdminExamPaperDetail} from '../adminExamPapers.service';
import type {AdminStackParamList} from '../../../navigation/types';
import type {QuestionType, QuestionPaperOption} from '../../../shared/types/exam';

type Nav = NativeStackNavigationProp<AdminStackParamList>;

const QUESTION_TYPES: QuestionType[] = ['MCQ', 'SHORT_ANSWER', 'LONG_ANSWER', 'TRUE_FALSE', 'FILL_IN_THE_BLANKS'];

const makeLabel = (i: number): string => String.fromCharCode(65 + i);

const defaultOptions = (): QuestionPaperOption[] => [
  {label: 'A', text: ''},
  {label: 'B', text: ''},
];

const trueFalseOptions = (): QuestionPaperOption[] => [
  {label: 'A', text: 'True'},
  {label: 'B', text: 'False'},
];

export function AdminQuestionFormScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<AdminStackParamList, 'AdminQuestionForm'>>();
  const {paperId, questionId} = route.params;
  const isEdit = !!questionId;

  const {data: paper, isLoading: paperLoading, isError, error: paperError, refetch} =
    useAdminExamPaperDetail(paperId);
  const addMutation = useAdminAddQuestion();
  const updateMutation = useAdminUpdateQuestion();

  const existing = isEdit && paper ? paper.questions.find(q => q.id === questionId) : undefined;

  const [questionType, setQuestionType] = useState<QuestionType>('MCQ');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<QuestionPaperOption[]>(defaultOptions);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [marks, setMarks] = useState('');
  const [negativeMarks, setNegativeMarks] = useState('0');

  const [questionTextError, setQuestionTextError] = useState<string | undefined>();
  const [marksError, setMarksError] = useState<string | undefined>();
  const [optionsError, setOptionsError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (existing && !seeded) {
      setQuestionType(existing.questionType as QuestionType);
      setQuestionText(existing.questionText);
      setOptions(existing.options && existing.options.length > 0 ? existing.options : defaultOptions());
      setCorrectAnswer(existing.correctAnswer ?? '');
      setMarks(String(existing.marks));
      setNegativeMarks(String(existing.negativeMarks));
      setSeeded(true);
    }
  }, [existing, seeded]);

  const TYPE_LABEL: Record<string, string> = {
    MCQ: t('myPapers_mcq'),
    SHORT_ANSWER: t('myPapers_shortAnswer'),
    LONG_ANSWER: t('myPapers_longAnswer'),
    TRUE_FALSE: t('myPapers_trueFalse'),
    FILL_IN_THE_BLANKS: t('myPapers_fillBlanks'),
  };

  const isMcq = questionType === 'MCQ';
  const isTrueFalse = questionType === 'TRUE_FALSE';

  const onTypeChange = (val: string) => {
    const newType = val as QuestionType;
    setQuestionType(newType);
    setOptionsError(undefined);
    if (newType === 'TRUE_FALSE') {
      setOptions(trueFalseOptions());
      setCorrectAnswer('');
    } else if (newType === 'MCQ') {
      setOptions(prev => (prev.length >= 2 ? prev : defaultOptions()));
    }
  };

  const updateOption = (index: number, text: string) => {
    setOptions(prev => prev.map((o, i) => (i === index ? {...o, text} : o)));
    setOptionsError(undefined);
  };

  const addOption = () => {
    if (options.length >= 10) return;
    setOptions(prev => [...prev, {label: makeLabel(prev.length), text: ''}]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    const updated = options.filter((_, i) => i !== index).map((o, i) => ({...o, label: makeLabel(i)}));
    setOptions(updated);
    if (correctAnswer && !updated.some(o => o.label === correctAnswer)) {
      setCorrectAnswer('');
    }
  };

  const onSubmit = () => {
    setSubmitError(undefined);
    let hasError = false;

    const trimmedText = questionText.trim();
    if (!trimmedText) {
      setQuestionTextError(t('myPapers_questionTextError'));
      hasError = true;
    } else {
      setQuestionTextError(undefined);
    }

    const numMarks = Number(marks);
    if (!marks || isNaN(numMarks) || numMarks <= 0) {
      setMarksError(t('myPapers_marksError'));
      hasError = true;
    } else {
      setMarksError(undefined);
    }

    if (isMcq || isTrueFalse) {
      const filledOptions = options.filter(o => o.text.trim().length > 0);
      if (filledOptions.length < 2) {
        setOptionsError(t('myPapers_optionsError'));
        hasError = true;
      } else {
        setOptionsError(undefined);
      }
    }

    if (hasError) return;

    const numNeg = Number(negativeMarks) || 0;

    const onError = (e: Error & {code?: string}) => {
      setSubmitError(e.message);
    };

    if (isEdit && questionId) {
      updateMutation.mutate(
        {
          paperId,
          questionId,
          input: {
            questionType,
            questionText: trimmedText,
            ...(isMcq || isTrueFalse ? {options} : {options: undefined}),
            correctAnswer: correctAnswer || undefined,
            marks: numMarks,
            negativeMarks: numNeg,
          },
        },
        {onSuccess: () => navigation.goBack(), onError},
      );
    } else {
      addMutation.mutate(
        {
          paperId,
          input: {
            questionType,
            questionText: trimmedText,
            ...(isMcq || isTrueFalse ? {options} : {}),
            correctAnswer: correctAnswer || undefined,
            marks: numMarks,
            negativeMarks: numNeg,
          },
        },
        {onSuccess: () => navigation.goBack(), onError},
      );
    }
  };

  if (isEdit && isError) {
    return (
      <Screen padded={false}>
        <CustomHeader
          title={t('myPapers_editQuestionTitle')}
          onBack={() => navigation.goBack()}
        />
        <EmptyState
          icon="warning"
          title={t('common_somethingWentWrong')}
          message={(paperError as {message?: string} | null)?.message ?? t('common_checkConnection')}
          actionLabel={t('common_retry')}
          onAction={() => refetch()}
        />
      </Screen>
    );
  }
  if (isEdit && (paperLoading || !paper)) {
    return (
      <Screen padded={false}>
        <CustomHeader
          title={t('myPapers_editQuestionTitle')}
          onBack={() => navigation.goBack()}
        />
        <Loader message={t('common_loading')} />
      </Screen>
    );
  }

  const correctAnswerOptions = options
    .filter(o => o.text.trim().length > 0)
    .map(o => ({label: `${o.label}. ${o.text}`, value: o.label}));

  return (
    <Screen padded={false}>
      <CustomHeader
        title={isEdit ? t('myPapers_editQuestionTitle') : t('myPapers_addQuestionTitle')}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{padding: theme.spacing.lg}}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Select
          label={t('myPapers_questionType')}
          value={questionType}
          options={QUESTION_TYPES.map(code => ({label: TYPE_LABEL[code] ?? code, value: code}))}
          onChange={onTypeChange}
          required
        />

        <CustomInput
          label={t('myPapers_questionText')}
          placeholder={t('myPapers_questionText')}
          value={questionText}
          onChangeText={val => {
            setQuestionText(val);
            setQuestionTextError(undefined);
          }}
          error={questionTextError}
          multiline
          required
        />

        {(isMcq || isTrueFalse) ? (
          <View style={{marginBottom: theme.spacing.md}}>
            <AppText variant="label" color="textSecondary" style={{marginBottom: theme.spacing.xs}}>
              {t('questionPapers_mcq') === 'MCQ' ? 'Options' : t('questionPapers_mcq')}
              {' *'}
            </AppText>
            {options.map((opt, i) => (
              <Row key={`opt-${i}`} gap={theme.spacing.sm} style={{marginBottom: theme.spacing.sm, alignItems: 'center'}}>
                <AppText variant="bodyBold" style={{minWidth: 24}}>{opt.label}.</AppText>
                <View style={{flex: 1}}>
                  <CustomInput
                    value={opt.text}
                    onChangeText={text => updateOption(i, text)}
                    placeholder={t('myPapers_optionPlaceholder', {label: opt.label})}
                    editable={!isTrueFalse}
                    containerStyle={{marginBottom: 0}}
                  />
                </View>
                {!isTrueFalse && options.length > 2 ? (
                  <Pressable onPress={() => removeOption(i)} hitSlop={8}>
                    <Icon name="delete" size={20} color={theme.colors.error} />
                  </Pressable>
                ) : null}
              </Row>
            ))}
            {optionsError ? (
              <AppText variant="caption" color="error" style={{marginBottom: theme.spacing.sm}}>
                {optionsError}
              </AppText>
            ) : null}
            {isMcq && options.length < 10 ? (
              <CustomButton
                title={t('myPapers_addOption')}
                variant="outline"
                onPress={addOption}
                fullWidth={false}
              />
            ) : null}
          </View>
        ) : null}

        {(isMcq || isTrueFalse) ? (
          <Select
            label={t('myPapers_correctAnswer')}
            value={correctAnswer}
            options={correctAnswerOptions}
            onChange={setCorrectAnswer}
            placeholder={t('myPapers_correctAnswer')}
          />
        ) : (
          <CustomInput
            label={t('myPapers_correctAnswer')}
            placeholder={t('myPapers_correctAnswer')}
            value={correctAnswer}
            onChangeText={setCorrectAnswer}
            multiline
          />
        )}

        <Row gap={theme.spacing.sm}>
          <View style={{flex: 1}}>
            <CustomInput
              label={t('myPapers_marks')}
              placeholder="0"
              value={marks}
              onChangeText={val => {
                setMarks(val);
                setMarksError(undefined);
              }}
              keyboardType="numeric"
              error={marksError}
              required
            />
          </View>
          <View style={{flex: 1}}>
            <CustomInput
              label={t('myPapers_negativeMarksLabel')}
              placeholder="0"
              value={negativeMarks}
              onChangeText={setNegativeMarks}
              keyboardType="numeric"
            />
          </View>
        </Row>

        {submitError ? (
          <AppText variant="caption" color="error" style={{marginBottom: theme.spacing.sm}}>
            {submitError}
          </AppText>
        ) : null}

        <CustomButton
          title={isEdit ? t('common_save') : t('myPapers_saveQuestion')}
          onPress={onSubmit}
          loading={addMutation.isPending || updateMutation.isPending}
        />
        <Spacer size={24} />
      </ScrollView>
    </Screen>
  );
}
