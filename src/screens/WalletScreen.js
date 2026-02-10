import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function WalletScreen({ navigation }) {
  const { colors, accentColor } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Mock wallet data - in a real app, this would come from an API
  const walletBalance = 0.00;
  const transactions = [];

  const getThemedStyles = () => ({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.h2, color: colors.text, fontWeight: '600' },
    content: {
      flex: 1,
      padding: spacing.lg,
    },
    balanceCard: {
      backgroundColor: accentColor,
      borderRadius: 16,
      padding: spacing.xl,
      marginBottom: spacing.xl,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 5,
    },
    balanceLabel: {
      ...typography.caption,
      color: colors.background,
      opacity: 0.9,
      marginBottom: spacing.xs,
    },
    balanceAmount: {
      ...typography.h1,
      color: colors.background,
      fontWeight: 'bold',
      fontSize: 36,
    },
    sectionTitle: {
      ...typography.h3,
      color: colors.text,
      fontWeight: '600',
      marginBottom: spacing.md,
    },
    addMoneyButton: {
      backgroundColor: colors.cardBackground,
      borderWidth: 2,
      borderColor: accentColor,
      borderRadius: 12,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xl,
    },
    addMoneyButtonText: {
      ...typography.h3,
      color: accentColor,
      fontWeight: '600',
      marginLeft: spacing.sm,
    },
    transactionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    transactionIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.lightGray,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    transactionDetails: {
      flex: 1,
    },
    transactionTitle: {
      ...typography.body,
      color: colors.text,
      fontWeight: '600',
      marginBottom: spacing.xs,
    },
    transactionDate: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    transactionAmount: {
      ...typography.h3,
      color: colors.text,
      fontWeight: '600',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: spacing.xl * 2,
    },
    emptyText: {
      ...typography.body,
      color: colors.textSecondary,
      marginTop: spacing.md,
      textAlign: 'center',
    },
  });

  const themedStyles = getThemedStyles();

  const handleAddMoney = () => {
    // In a real app, this would open a payment gateway
    alert('Add money functionality will be implemented here');
  };

  return (
    <SafeAreaView style={themedStyles.container}>
      <View style={themedStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={themedStyles.headerTitle}>Wallet</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={themedStyles.content} showsVerticalScrollIndicator={false}>
        <View style={themedStyles.balanceCard}>
          <Text style={themedStyles.balanceLabel}>Available Balance</Text>
          <Text style={themedStyles.balanceAmount}>₦{walletBalance.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={themedStyles.addMoneyButton}
          onPress={handleAddMoney}
          activeOpacity={0.7}
        >
          <Ionicons name="add-circle" size={24} color={accentColor} />
          <Text style={themedStyles.addMoneyButtonText}>Add Money</Text>
        </TouchableOpacity>

        <Text style={themedStyles.sectionTitle}>Transaction History</Text>

        {loading ? (
          <ActivityIndicator size="large" color={accentColor} style={{ marginTop: spacing.xl }} />
        ) : transactions.length > 0 ? (
          transactions.map((transaction, index) => (
            <View key={index} style={themedStyles.transactionItem}>
              <View style={themedStyles.transactionIcon}>
                <Ionicons
                  name={transaction.type === 'credit' ? 'arrow-down-circle' : 'arrow-up-circle'}
                  size={24}
                  color={transaction.type === 'credit' ? accentColor : colors.textSecondary}
                />
              </View>
              <View style={themedStyles.transactionDetails}>
                <Text style={themedStyles.transactionTitle}>{transaction.description}</Text>
                <Text style={themedStyles.transactionDate}>{transaction.date}</Text>
              </View>
              <Text style={[
                themedStyles.transactionAmount,
                { color: transaction.type === 'credit' ? accentColor : colors.text }
              ]}>
                {transaction.type === 'credit' ? '+' : '-'}₦{transaction.amount.toFixed(2)}
              </Text>
            </View>
          ))
        ) : (
          <View style={themedStyles.emptyContainer}>
            <Ionicons name="wallet-outline" size={64} color={colors.textSecondary} />
            <Text style={themedStyles.emptyText}>No transactions yet</Text>
            <Text style={[themedStyles.emptyText, { marginTop: spacing.xs }]}>
              Your transaction history will appear here
            </Text>
          </View>
        )}

        <View style={{ marginBottom: spacing.xl * 2 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});

