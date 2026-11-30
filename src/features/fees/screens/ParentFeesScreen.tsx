/** Parent fees — child switcher, fee summary, fee list (with status), payment history tab. */
import React, {useState} from 'react';
import {View, ScrollView, RefreshControl, Pressable} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTheme, useThemedStyles} from '../../../core/theme';
import {useLanguage} from '../../../core/i18n';
import type {TranslationKey} from '../../../core/i18n';
import {
  Screen,
  AppText,
  CustomHeader,
  CustomCard,
  Badge,
  SectionTitle,
  EmptyState,
  Loader,
  Row,
  Spacer,
  Divider,
  ChildSwitcher,
} from '../../../shared/components';
import {formatCurrency, formatDate, formatDateTime} from '../../../core/utils/format';
import {parentFeeDisplayStatusTone} from '../../../shared/helpers';
import {useParentProfile} from '../../parent/parentStudents.service';
import {useParentFees} from '../../parent/parentFees.service';
import type {ParentStackParamList} from '../../../navigation/types';
import {ScreenNames} from '../../../navigation/ScreenNames';
import type {ParentChild, ParentFeeDisplayStatus, ParentFeeItem, ParentPaymentItem, ParentPaymentMode} from '../../../shared/types';

type Nav = NativeStackNavigationProp<ParentStackParamList>;
type Tab = 'fees' | 'payments';

const DISPLAY_STATUS_KEY: Record<ParentFeeDisplayStatus, TranslationKey> = {
  PAID: 'parentFees_statusPaid',
  PARTIAL: 'parentFees_statusPartial',
  PENDING: 'parentFees_statusPending',
  OVERDUE: 'parentFees_statusOverdue',
  WAIVED: 'parentFees_statusWaived',
  CANCELLED: 'parentFees_statusPending',
};

const PAYMENT_MODE_LABEL: Record<ParentPaymentMode, string> = {
  CASH: 'Cash',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank Transfer',
  CHEQUE: 'Cheque',
  CARD: 'Card',
  ONLINE: 'Online',
};

export function ParentFeesScreen(): React.JSX.Element {
  const {t} = useLanguage();
  const {data: profile, isLoading: profileLoading} = useParentProfile();
  const [activeChildId, setActiveChildId] = useState<string | null>(null);

  if (profileLoading || !profile) {
    return <Loader message={t('parentFees_loadingFees')} />;
  }

  const {children} = profile;

  if (children.length === 0) {
    return (
      <Screen padded={false}>
        <CustomHeader title={t('parentFees_headerTitle')} />
        <EmptyState
          icon="fee"
          title={t('parentFees_noFeeRecord')}
          message={t('parentFees_noFeeRecordMessage')}
        />
      </Screen>
    );
  }

  const child = children.find(c => c.id === activeChildId) ?? children[0];

  return (
    <ParentFeesContent
      studentId={child.id}
      allChildren={children}
      activeChildId={child.id}
      onSelectChild={setActiveChildId}
    />
  );
}

function ParentFeesContent({
  studentId,
  allChildren,
  activeChildId,
  onSelectChild,
}: {
  studentId: string;
  allChildren: ParentChild[];
  activeChildId: string;
  onSelectChild: (id: string) => void;
}): React.JSX.Element {
  const {theme} = useTheme();
  const navigation = useNavigation<Nav>();
  const {t} = useLanguage();
  const [activeTab, setActiveTab] = useState<Tab>('fees');

  const {
    data: feeData,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useParentFees(studentId);

  const styles = useThemedStyles(t2 => ({
    scrollContent: {
      padding: t2.spacing.lg,
      paddingBottom: t2.spacing.xxxl,
    },
    tabRow: {
      flexDirection: 'row' as const,
      backgroundColor: t2.colors.surfaceVariant,
      borderRadius: t2.radius.lg,
      padding: 4,
      marginBottom: t2.spacing.md,
    },
    tab: {
      flex: 1,
      paddingVertical: t2.spacing.sm,
      borderRadius: t2.radius.md,
      alignItems: 'center' as const,
    },
    tabActive: {
      backgroundColor: t2.colors.surface,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    summaryGrid: {
      flexDirection: 'row' as const,
      flexWrap: 'wrap' as const,
      marginHorizontal: -t2.spacing.xs,
    },
    summaryCell: {
      width: '50%' as const,
      paddingHorizontal: t2.spacing.xs,
      marginBottom: t2.spacing.sm,
    },
    summaryBox: {
      padding: t2.spacing.md,
      borderRadius: t2.radius.md,
      backgroundColor: t2.colors.surfaceVariant,
    },
    feeItem: {
      paddingVertical: t2.spacing.sm,
    },
    feeItemHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'flex-start' as const,
    },
    feeItemDetails: {
      marginTop: t2.spacing.xs,
    },
    paymentItem: {
      paddingVertical: t2.spacing.md,
    },
    paymentRight: {
      alignItems: 'flex-end' as const,
    },
    pressable: {
      borderRadius: t2.radius.md,
    },
  }));

  if (isLoading) {
    return <Loader message={t('parentFees_loadingFees')} />;
  }

  if (isError || !feeData) {
    return (
      <Screen padded={false}>
        <CustomHeader title={t('parentFees_headerTitle')} onBack={() => navigation.goBack()} />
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

  const {totals, fees, payments} = feeData;

  return (
    <Screen padded={false}>
      <CustomHeader title={t('parentFees_headerTitle')} onBack={() => navigation.goBack()} />
      <ChildSwitcher children={allChildren} activeChildId={activeChildId} onSelect={onSelectChild} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
        }>

        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCell}>
            <View style={styles.summaryBox}>
              <AppText variant="caption" color="textSecondary">{t('parentFees_totalPayable')}</AppText>
              <AppText variant="h3">{formatCurrency(totals.payableAmount)}</AppText>
            </View>
          </View>
          <View style={styles.summaryCell}>
            <View style={styles.summaryBox}>
              <AppText variant="caption" color="textSecondary">{t('parentFees_totalPaid')}</AppText>
              <AppText variant="h3" color="success">{formatCurrency(totals.paidAmount)}</AppText>
            </View>
          </View>
          <View style={styles.summaryCell}>
            <View style={styles.summaryBox}>
              <AppText variant="caption" color="textSecondary">{t('parentFees_balance')}</AppText>
              <AppText variant="h3" color={totals.balanceAmount > 0 ? 'error' : 'text'}>
                {formatCurrency(totals.balanceAmount)}
              </AppText>
            </View>
          </View>
          <View style={styles.summaryCell}>
            <View style={styles.summaryBox}>
              <AppText variant="caption" color="textSecondary">{t('parentFees_overdue')}</AppText>
              <AppText variant="h3" color={totals.overdueAmount > 0 ? 'error' : 'text'}>
                {formatCurrency(totals.overdueAmount)}
              </AppText>
            </View>
          </View>
        </View>

        <Spacer size={theme.spacing.sm} />

        {/* Tab Switcher */}
        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tab, activeTab === 'fees' && styles.tabActive]}
            onPress={() => setActiveTab('fees')}>
            <AppText variant="label" color={activeTab === 'fees' ? 'primary' : 'textSecondary'}>
              {t('parentFees_tabFees')}
            </AppText>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === 'payments' && styles.tabActive]}
            onPress={() => setActiveTab('payments')}>
            <AppText variant="label" color={activeTab === 'payments' ? 'primary' : 'textSecondary'}>
              {t('parentFees_tabPayments')}
            </AppText>
          </Pressable>
        </View>

        {activeTab === 'fees' ? (
          <FeesList fees={fees} />
        ) : (
          <PaymentsList
            payments={payments}
            onViewReceipt={(paymentId) => navigation.navigate(ScreenNames.FeeReceipt, {paymentId})}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

function FeesList({fees}: {fees: ParentFeeItem[]}): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const styles = useThemedStyles(t2 => ({
    feeItem: {
      paddingVertical: t2.spacing.sm,
    },
    feeItemHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'flex-start' as const,
    },
    titleWrap: {
      flex: 1,
      marginRight: t2.spacing.sm,
    },
    detailRow: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      marginTop: t2.spacing.xxs,
    },
  }));

  if (fees.length === 0) {
    return (
      <EmptyState
        icon="fee"
        title={t('parentFees_noFeeRecord')}
        message={t('parentFees_noFeeRecordMessage')}
      />
    );
  }

  return (
    <CustomCard padded={false} style={{paddingHorizontal: theme.spacing.lg}}>
      {fees.map((fee, i) => (
        <View key={fee.id}>
          {i > 0 && <Divider />}
          <View style={styles.feeItem}>
            <View style={styles.feeItemHeader}>
              <View style={styles.titleWrap}>
                <AppText variant="bodyBold">{fee.title}</AppText>
                <AppText variant="caption" color="textSecondary">{fee.category}</AppText>
              </View>
              <Badge
                label={t(DISPLAY_STATUS_KEY[fee.displayStatus])}
                tone={parentFeeDisplayStatusTone(fee.displayStatus)}
              />
            </View>
            <View style={styles.detailRow}>
              <AppText variant="caption" color="textSecondary">
                {t('parentFees_dueDate', {date: formatDate(fee.dueDate)})}
              </AppText>
              <AppText variant="bodyBold">{formatCurrency(fee.payableAmount)}</AppText>
            </View>
            {(fee.paidAmount > 0 || fee.balanceAmount > 0) && (
              <View style={styles.detailRow}>
                <AppText variant="caption" color="success">
                  {t('parentFees_statusPaid')}: {formatCurrency(fee.paidAmount)}
                </AppText>
                {fee.balanceAmount > 0 && (
                  <AppText variant="caption" color="error">
                    {t('parentFees_balance')}: {formatCurrency(fee.balanceAmount)}
                  </AppText>
                )}
              </View>
            )}
            {fee.discount > 0 && (
              <AppText variant="caption" color="primary">
                {t('parentFees_discount')}: -{formatCurrency(fee.discount)}
              </AppText>
            )}
            {fee.fine > 0 && (
              <AppText variant="caption" color="error">
                {t('parentFees_fine')}: +{formatCurrency(fee.fine)}
              </AppText>
            )}
          </View>
        </View>
      ))}
    </CustomCard>
  );
}

function PaymentsList({
  payments,
  onViewReceipt,
}: {
  payments: ParentPaymentItem[];
  onViewReceipt: (paymentId: string) => void;
}): React.JSX.Element {
  const {theme} = useTheme();
  const {t} = useLanguage();
  const styles = useThemedStyles(t2 => ({
    paymentItem: {
      paddingVertical: t2.spacing.md,
    },
    paymentHeader: {
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      alignItems: 'flex-start' as const,
    },
    titleWrap: {
      flex: 1,
      marginRight: t2.spacing.sm,
    },
  }));

  if (payments.length === 0) {
    return (
      <EmptyState
        icon="fee"
        title={t('parentFees_noPayments')}
        message={t('parentFees_noPaymentsMessage')}
      />
    );
  }

  return (
    <CustomCard padded={false} style={{paddingHorizontal: theme.spacing.lg}}>
      {payments.map((payment, i) => (
        <View key={payment.id}>
          {i > 0 && <Divider />}
          <Pressable
            style={styles.paymentItem}
            onPress={() => onViewReceipt(payment.id)}>
            <View style={styles.paymentHeader}>
              <View style={styles.titleWrap}>
                <AppText variant="bodyBold">
                  {t('parentFees_receiptNo', {no: payment.receiptNo})}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {payment.fee.title} · {payment.fee.category}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {t('parentFees_paidVia', {mode: PAYMENT_MODE_LABEL[payment.mode]})} · {formatDateTime(payment.paidAt)}
                </AppText>
              </View>
              <AppText variant="h3" color="success">
                {formatCurrency(payment.amount)}
              </AppText>
            </View>
          </Pressable>
        </View>
      ))}
    </CustomCard>
  );
}
