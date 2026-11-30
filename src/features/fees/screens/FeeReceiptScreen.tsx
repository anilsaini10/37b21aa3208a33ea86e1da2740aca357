/** Payment receipt screen — parent role. Reads {paymentId} from route params. */
import React from 'react';
import {ScrollView, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useTheme, useThemedStyles} from '../../../core/theme';
import {useLanguage} from '../../../core/i18n';
import {
  Screen,
  AppText,
  CustomHeader,
  CustomCard,
  Badge,
  Divider,
  Row,
  Icon,
  Loader,
  EmptyState,
} from '../../../shared/components';
import {formatCurrency, formatDateTime} from '../../../core/utils/format';
import {usePaymentReceipt} from '../../parent/parentFees.service';
import type {ParentPaymentMode} from '../../../shared/types';

const PAYMENT_MODE_LABEL: Record<ParentPaymentMode, string> = {
  CASH: 'Cash',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank Transfer',
  CHEQUE: 'Cheque',
  CARD: 'Card',
  ONLINE: 'Online',
};

export function FeeReceiptScreen(): React.JSX.Element {
  const {theme} = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const {paymentId} = (route.params ?? {}) as {paymentId: string};
  const {t} = useLanguage();

  const {data: payment, isLoading} = usePaymentReceipt(paymentId);

  const styles = useThemedStyles(t2 => ({
    scrollContent: {
      padding: t2.spacing.lg,
    },
    header: {
      alignItems: 'center' as const,
      marginBottom: t2.spacing.md,
    },
    statusBadgeWrapper: {
      marginTop: t2.spacing.xs,
    },
    lineItemRow: {
      marginVertical: t2.spacing.xs,
    },
    spacer: {
      height: t2.spacing.lg,
    },
    amountBlock: {
      alignItems: 'center' as const,
      paddingVertical: t2.spacing.md,
    },
  }));

  if (isLoading) {
    return <Loader message={t('parentFees_loadingReceipt')} />;
  }
  if (!payment) {
    return (
      <Screen padded={false}>
        <CustomHeader title={t('parentFees_receiptTitle')} onBack={() => navigation.goBack()} />
        <EmptyState title={t('parentFees_receiptNotFound')} icon="fee" />
      </Screen>
    );
  }

  const LineItem = ({label, value, bold}: {label: string; value: string; bold?: boolean}) => (
    <Row justify="space-between" style={styles.lineItemRow}>
      <AppText variant={bold ? 'bodyBold' : 'caption'} color={bold ? 'text' : 'textSecondary'}>
        {label}
      </AppText>
      <AppText variant={bold ? 'bodyBold' : 'body'}>{value}</AppText>
    </Row>
  );

  return (
    <Screen padded={false}>
      <CustomHeader title={t('parentFees_receiptTitle')} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <CustomCard>
          <View style={styles.header}>
            <Icon name="fee" size={36} color={theme.colors.primary} />
            <AppText variant="h3">
              {t('parentFees_receiptNo', {no: payment.receiptNo})}
            </AppText>
            <View style={styles.statusBadgeWrapper}>
              <Badge
                label={payment.status === 'SUCCESS' ? 'Success' : 'Void'}
                tone={payment.status === 'SUCCESS' ? 'success' : 'error'}
              />
            </View>
          </View>

          <View style={styles.amountBlock}>
            <AppText variant="caption" color="textSecondary">{t('parentFees_receiptAmount')}</AppText>
            <AppText variant="h1" color="success">{formatCurrency(payment.amount)}</AppText>
          </View>

          <Divider />
          {payment.student && (
            <LineItem label={t('parentFees_receiptStudent')} value={payment.student.name} />
          )}
          {payment.student && (
            <LineItem label={t('parentFees_receiptAdmNo')} value={payment.student.admissionNo} />
          )}
          <LineItem label={t('parentFees_receiptFee')} value={payment.fee.title} />
          <LineItem label={t('parentFees_receiptSession')} value={payment.fee.session} />
          <Divider />
          <LineItem label={t('parentFees_receiptMode')} value={PAYMENT_MODE_LABEL[payment.mode]} />
          <LineItem label={t('parentFees_receiptDate')} value={formatDateTime(payment.paidAt)} />
          {payment.referenceNo && (
            <LineItem label={t('parentFees_receiptRef')} value={payment.referenceNo} />
          )}
          <LineItem label={t('parentFees_receiptCollectedBy')} value={payment.collectedBy.name} />
        </CustomCard>
      </ScrollView>
    </Screen>
  );
}
