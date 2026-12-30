import { View, Text, ScrollView } from 'react-native';
import { useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useAIStore } from '@/store/aiStore';
import { Icon, Loading } from '@/components/ui';
import type { IconName } from '@/components/ui';
import { AIInsight, AITrend } from '@/services/ai.service';
import { useThemeStore } from '@/store/themeStore';

export default function InsightDetailsScreen() {
  const { reportId } = useLocalSearchParams<{ reportId: string }>();
  const { currentInsight, isLoading, fetchInsightById, anomalies, recommendations } = useAIStore();
  const colors = useThemeStore(state => state.colors);

  useEffect(() => {
    if (reportId) {
      fetchInsightById(reportId);
    }
  }, [reportId]);

  if (isLoading || !currentInsight) {
    return <Loading />;
  }

  const getSeverityColor = (direction: 'up' | 'down' | 'stable') => {
    switch (direction) {
      case 'up':
        return 'text-success dark:text-success-dark';
      case 'down':
        return 'text-danger dark:text-danger-dark';
      case 'stable':
        return 'text-gray-600 dark:text-gray-300';
    }
  };

  // Fond neutre : seule la variation porte la couleur d'état (charte).
  const getSeverityBg = (_direction: 'up' | 'down' | 'stable') =>
    'bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700';

  const getCategoryIcon = (category: string): IconName => {
    const icons: Record<string, IconName> = {
      savings: 'money',
      expenses: 'credit-card',
      participation: 'users',
      growth: 'line-chart',
      risk: 'exclamation-triangle',
      performance: 'bullseye',
    };
    return icons[category] || 'lightbulb-o';
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700">
        <Text className="text-gray-600 dark:text-gray-300">
          Période: {new Date(currentInsight.periodStart).toLocaleDateString('fr-FR')} -{' '}
          {new Date(currentInsight.periodEnd).toLocaleDateString('fr-FR')}
        </Text>
        <Text className="text-xs text-gray-600 dark:text-gray-400 mt-1 tabular-nums">
          {currentInsight.transactionsAnalyzed} transactions analysées
        </Text>
      </View>

      {/* Summary */}
      <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 mx-4 mt-4 rounded-control">
        <View className="flex-row items-center mb-3">
          <Icon name="bar-chart" size={18} color={colors.inkMuted} />
          <Text
            accessibilityRole="header"
            className="ml-2 text-lg font-semibold text-gray-900 dark:text-gray-50"
          >
            Résumé
          </Text>
        </View>
        <Text className="text-gray-700 dark:text-gray-200 leading-6">
          {currentInsight.report.summary}
        </Text>

        <View className="flex-row justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <View>
            <Text className="text-xs text-gray-600 dark:text-gray-400">Cotisations</Text>
            <Text className="text-lg font-semibold text-gray-900 dark:text-gray-50 tabular-nums">
              +{currentInsight.report.totalContributions.toLocaleString('fr-FR')}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-gray-600 dark:text-gray-400">Dépenses</Text>
            <Text className="text-lg font-semibold text-gray-900 dark:text-gray-50 tabular-nums">
              -{currentInsight.report.totalExpenses.toLocaleString('fr-FR')}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-gray-600 dark:text-gray-400">Solde</Text>
            <Text className="text-lg font-semibold text-gray-900 dark:text-gray-50 tabular-nums">
              {currentInsight.report.netBalance.toLocaleString('fr-FR')}
            </Text>
          </View>
        </View>
      </View>

      {/* Insights */}
      {currentInsight.report.insights.length > 0 && (
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 mx-4 mt-4 rounded-control">
          <View className="flex-row items-center mb-4">
            <Icon name="lightbulb-o" size={18} color={colors.inkMuted} />
            <Text
              accessibilityRole="header"
              className="ml-2 text-lg font-semibold text-gray-900 dark:text-gray-50"
            >
              Points clés
            </Text>
          </View>

          {currentInsight.report.insights.map((insight: AIInsight, index: number) => (
            <View
              key={index}
              className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
            >
              <View className="flex-row items-center mb-2">
                <Icon name={getCategoryIcon(insight.category)} size={16} color={colors.inkMuted} />
                <Text className="ml-2 text-sm font-semibold text-gray-700 dark:text-gray-200 capitalize">
                  {insight.category}
                </Text>
              </View>
              <Text className="text-gray-700 dark:text-gray-200 mb-2">{insight.observation}</Text>
              <View className="bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 p-3 rounded-control">
                <Text className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">
                  Recommandation
                </Text>
                <Text className="text-sm text-gray-900 dark:text-gray-100">
                  {insight.recommendation}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Trends */}
      {currentInsight.report.trends.length > 0 && (
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 mx-4 mt-4 rounded-control">
          <View className="flex-row items-center mb-4">
            <Icon name="line-chart" size={18} color={colors.inkMuted} />
            <Text
              accessibilityRole="header"
              className="ml-2 text-lg font-semibold text-gray-900 dark:text-gray-50"
            >
              Tendances
            </Text>
          </View>

          {currentInsight.report.trends.map((trend: AITrend, index: number) => (
            <View
              key={index}
              className={`mb-3 p-4 rounded-control ${getSeverityBg(trend.direction)}`}
            >
              <View className="flex-row items-center justify-between mb-2">
                <Text className="font-semibold text-gray-900 dark:text-gray-100">
                  {trend.metric}
                </Text>
                <View className="flex-row items-center">
                  <Icon
                    name={
                      trend.direction === 'up'
                        ? 'arrow-up'
                        : trend.direction === 'down'
                          ? 'arrow-down'
                          : 'minus'
                    }
                    size={14}
                    color={
                      trend.direction === 'up'
                        ? colors.success
                        : trend.direction === 'down'
                          ? colors.danger
                          : colors.inkMuted
                    }
                  />
                  <Text
                    className={`ml-1 text-lg font-semibold tabular-nums ${getSeverityColor(trend.direction)}`}
                  >
                    {trend.change > 0 ? '+' : ''}
                    {trend.change.toFixed(1)}%
                  </Text>
                </View>
              </View>
              <Text className="text-gray-600 dark:text-gray-300 tabular-nums">
                Valeur actuelle: {trend.value.toLocaleString('fr-FR')}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.recommendations.length > 0 && (
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 mx-4 mt-4 rounded-control">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-gray-900 dark:text-gray-50 mb-3"
          >
            Recommandations
          </Text>
          {recommendations.recommendations.map((item, index) => (
            <View key={index} className="mb-3">
              <Text className="font-semibold text-gray-900 dark:text-gray-100">{item.title}</Text>
              <Text className="text-gray-700 dark:text-gray-200">{item.description}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Anomalies */}
      {anomalies && anomalies.anomalies.length > 0 && (
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 mx-4 mt-4 rounded-control">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-gray-900 dark:text-gray-50 mb-3"
          >
            Anomalies
          </Text>
          {anomalies.anomalies.map((item, index) => (
            <View key={index} className="mb-3">
              <Text className="text-gray-900 dark:text-gray-100">{item.description}</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-300">
                {item.recommendation}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View className="h-8" />
    </ScrollView>
  );
}
