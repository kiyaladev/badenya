import { formatMoney } from '@/utils/format';
import { calendarDay, parseCalendarDay } from '@/utils/reportDates';
import { Alert } from '@/services/dialog.service';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import reportService, { ReportSummary } from '@/services/report.service';
import { Button, Icon } from '@/components/ui';
import { getCapabilities } from '@/services/capabilities.service';
import { useGroupStore } from '@/store/groupStore';
import logger from '@/services/logger';
import { getCategoryLabel } from '@/constants/labels';
import { useThemeStore } from '@/store/themeStore';

type ReportPeriod = 'all' | 'month' | 'year' | 'custom';
type DateField = 'start' | 'end';

const getPeriodRange = (
  period: ReportPeriod,
  customStartDate: Date,
  customEndDate: Date
): { startDate?: string; endDate?: string } => {
  if (period === 'month') {
    const now = new Date();
    return {
      startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).toISOString(),
    };
  }

  if (period === 'year') {
    const now = new Date();
    return {
      startDate: new Date(now.getFullYear(), 0, 1).toISOString(),
      endDate: new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999).toISOString(),
    };
  }

  if (period === 'custom') {
    const start = new Date(customStartDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(customEndDate);
    end.setHours(23, 59, 59, 999);
    return { startDate: start.toISOString(), endDate: end.toISOString() };
  }

  return {};
};

const formatDate = (date: Date) =>
  date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });

export default function GroupReportsScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const { groups, fetchGroups } = useGroupStore();
  const colors = useThemeStore(state => state.colors);

  useEffect(() => {
    if (groups.length === 0) fetchGroups();
  }, []);
  const [aiEnabled, setAiEnabled] = useState(false);

  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>('all');
  const [customStartDate, setCustomStartDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [customEndDate, setCustomEndDate] = useState(() => new Date());
  const [dateField, setDateField] = useState<DateField | null>(null);

  const group = groups.find(g => g._id === groupId);
  const currency = group?.currency || 'XOF';

  const getSelectedPeriod = () => getPeriodRange(selectedPeriod, customStartDate, customEndDate);

  const handlePeriodChange = (period: ReportPeriod) => {
    setSelectedPeriod(period);
    if (period === 'custom') {
      setDateField(null);
    }
  };

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    setDateField(null);
    if (event.type === 'dismissed' || !date) return;

    if (dateField === 'start') {
      if (calendarDay(date) > calendarDay(customEndDate)) {
        Alert.alert('Période invalide', 'La date de début doit précéder la date de fin.');
        return;
      }
      setCustomStartDate(date);
      return;
    }

    if (calendarDay(date) < calendarDay(customStartDate)) {
      Alert.alert('Période invalide', 'La date de fin doit suivre la date de début.');
      return;
    }
    setCustomEndDate(date);
  };

  useEffect(() => {
    getCapabilities().then(c => setAiEnabled(c.ai));
  }, []);

  useEffect(() => {
    if (!groupId) return;
    let active = true;
    const { startDate, endDate } = getPeriodRange(selectedPeriod, customStartDate, customEndDate);
    setLoading(true);
    setSummary(null);
    reportService
      .getGroupSummary(groupId, startDate, endDate)
      .then(data => {
        if (active) setSummary(data);
      })
      .catch(error => {
        if (!active) return;
        logger.error('GroupReports', 'Error loading summary', error);
        Alert.alert('Erreur', 'Impossible de charger le rapport');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [groupId, selectedPeriod, customStartDate, customEndDate]);

  const handleDownloadPdf = async () => {
    if (!group) return;

    try {
      setDownloading(true);
      const { startDate, endDate } = getSelectedPeriod();
      const uri = await reportService.downloadPdfReport(groupId!, group.name, startDate, endDate);
      const shared = await reportService.shareReport(uri, 'application/pdf');
      if (!shared) Alert.alert('Rapport enregistré', `Le fichier est disponible ici : ${uri}`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      logger.error('GroupReports', 'Error downloading PDF', error);
      Alert.alert('Erreur', 'Impossible de télécharger le rapport PDF');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadExcel = async () => {
    if (!group) return;

    try {
      setDownloading(true);
      const { startDate, endDate } = getSelectedPeriod();
      const uri = await reportService.downloadExcelReport(groupId!, group.name, startDate, endDate);
      const shared = await reportService.shareReport(
        uri,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      if (!shared) Alert.alert('Export enregistré', `Le fichier est disponible ici : ${uri}`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      logger.error('GroupReports', 'Error downloading Excel', error);
      Alert.alert('Erreur', "Impossible de télécharger l'export Excel");
    } finally {
      setDownloading(false);
    }
  };

  if (!group) {
    return (
      <View className="flex-1 bg-gray-50 dark:bg-gray-950 items-center justify-center">
        <Text className="text-gray-600 dark:text-gray-300">Groupe non trouvé</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <View className="px-6 py-6">
        <Text className="text-gray-600 dark:text-gray-300 mb-4">{group.name}</Text>

        {aiEnabled && (
          <TouchableOpacity
            onPress={() => router.push(`/(screens)/group-insights?groupId=${groupId}`)}
            accessibilityRole="link"
            className="flex-row items-center mb-6"
          >
            <Icon name="lightbulb-o" size={16} color={colors.accent} />
            <Text className="text-primary-600 dark:text-primary-400 font-medium ml-2">
              Voir l'analyse IA du groupe
            </Text>
          </TouchableOpacity>
        )}

        {/* Period Selector */}
        <View className="mb-6">
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Période</Text>
          <View className="flex-row flex-wrap gap-2">
            {(['all', 'month', 'year', 'custom'] as const).map(period => (
              <TouchableOpacity
                key={period}
                onPress={() => handlePeriodChange(period)}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedPeriod === period }}
                className={`rounded-control border px-3 py-3 ${
                  selectedPeriod === period
                    ? 'border-primary-600 bg-primary-50 dark:border-primary-400 dark:bg-primary-950'
                    : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                }`}
              >
                <Text
                  className={`text-center font-medium ${
                    selectedPeriod === period
                      ? 'text-primary-700 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-200'
                  }`}
                >
                  {period === 'all'
                    ? 'Tout'
                    : period === 'month'
                      ? 'Ce mois'
                      : period === 'year'
                        ? 'Cette année'
                        : 'Personnalisé'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedPeriod === 'custom' && (
            <View className="mt-3 rounded-control border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3">
              <Text className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                Choisissez une période précise
              </Text>
              {Platform.OS === 'web' ? (
                <View className="flex-row flex-wrap gap-2">
                  {(['start', 'end'] as const).map(field => {
                    const start = field === 'start';
                    const label = start ? 'Date de début' : 'Date de fin';
                    return (
                      <label key={field} className="report-date" style={{ color: colors.text }}>
                        {label}
                        <input
                          type="date"
                          aria-label={label}
                          value={calendarDay(start ? customStartDate : customEndDate)}
                          min={start ? undefined : calendarDay(customStartDate)}
                          max={start ? calendarDay(customEndDate) : undefined}
                          onChange={event => {
                            const date = parseCalendarDay(event.currentTarget.value);
                            if (date && event.currentTarget.validity.valid)
                              (start ? setCustomStartDate : setCustomEndDate)(date);
                          }}
                          style={{
                            borderColor: colors.border,
                            color: colors.text,
                            background: colors.card,
                          }}
                        />
                      </label>
                    );
                  })}
                </View>
              ) : (
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setDateField('start')}
                    accessibilityRole="button"
                    accessibilityLabel={`Date de début : ${formatDate(customStartDate)}`}
                    className="flex-1 rounded-control border border-gray-200 dark:border-gray-700 px-3 py-2"
                  >
                    <Text className="text-xs text-gray-600 dark:text-gray-400">Début</Text>
                    <Text className="font-medium text-gray-900 dark:text-gray-100">
                      {formatDate(customStartDate)}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setDateField('end')}
                    accessibilityRole="button"
                    accessibilityLabel={`Date de fin : ${formatDate(customEndDate)}`}
                    className="flex-1 rounded-control border border-gray-200 dark:border-gray-700 px-3 py-2"
                  >
                    <Text className="text-xs text-gray-600 dark:text-gray-400">Fin</Text>
                    <Text className="font-medium text-gray-900 dark:text-gray-100">
                      {formatDate(customEndDate)}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {dateField && (
            <DateTimePicker
              value={dateField === 'start' ? customStartDate : customEndDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={dateField === 'start' ? customEndDate : undefined}
              minimumDate={dateField === 'end' ? customStartDate : undefined}
              onChange={handleDateChange}
            />
          )}
        </View>

        {loading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color={colors.accent} />
            <Text className="text-gray-600 dark:text-gray-300 mt-4">Chargement du rapport...</Text>
          </View>
        ) : summary ? (
          <>
            {/* Summary Cards */}
            <View className="mb-6">
              <Text
                accessibilityRole="header"
                className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3"
              >
                Résumé
              </Text>

              <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-3">
                <View className="flex-row flex-wrap gap-2 justify-between items-center mb-2">
                  <Text className="text-gray-600 dark:text-gray-300">Total cotisations</Text>
                  <Text className="text-lg font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {summary.totalContributions > 0 ? '+' : ''}
                    {formatMoney(summary.totalContributions, currency)}
                  </Text>
                </View>

                <View className="flex-row flex-wrap gap-2 justify-between items-center mb-2">
                  <Text className="text-gray-600 dark:text-gray-300">Total dépenses</Text>
                  <Text className="text-lg font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatMoney(summary.totalExpenses ? -summary.totalExpenses : 0, currency)}
                  </Text>
                </View>

                {summary.totalRefunds > 0 && (
                  <View className="flex-row flex-wrap gap-2 justify-between items-center mb-2">
                    <Text className="text-gray-600 dark:text-gray-300">Remboursements</Text>
                    <Text className="text-lg font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                      {formatMoney(-summary.totalRefunds, currency)}
                    </Text>
                  </View>
                )}

                <View className="border-t border-gray-200 dark:border-gray-700 my-2" />

                <View className="flex-row flex-wrap gap-2 justify-between items-center">
                  <Text className="text-gray-900 dark:text-gray-100 font-semibold">
                    Solde de la période
                  </Text>
                  <Text
                    className={`text-xl font-semibold tabular-nums ${summary.netBalance >= 0 ? 'text-gray-900 dark:text-gray-100' : 'text-danger dark:text-danger-dark'}`}
                  >
                    {summary.netBalance > 0 ? '+' : ''}
                    {formatMoney(summary.netBalance, currency)}
                  </Text>
                </View>

                <Text className="text-gray-600 dark:text-gray-400 text-sm mt-2 tabular-nums">
                  {summary.transactionCount} transaction{summary.transactionCount > 1 ? 's' : ''}
                </Text>
              </View>
            </View>

            {/* Category Breakdown */}
            {summary.expensesByCategory.length > 0 && (
              <View className="mb-6">
                <Text
                  accessibilityRole="header"
                  className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3"
                >
                  Dépenses par catégorie
                </Text>
                <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4">
                  {summary.expensesByCategory.slice(0, 5).map(cat => (
                    <View
                      key={getCategoryLabel(cat.category)}
                      className="flex-row flex-wrap gap-2 justify-between items-center mb-3"
                    >
                      <View className="flex-row items-center flex-1">
                        <Text className="text-gray-700 dark:text-gray-200 flex-1">
                          {getCategoryLabel(cat.category)}
                        </Text>
                      </View>
                      <Text className="text-gray-900 dark:text-gray-50 font-medium tabular-nums">
                        {formatMoney(cat.amount, currency)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Top Contributors */}
            {summary.contributionsByMember.length > 0 && (
              <View className="mb-6">
                <Text
                  accessibilityRole="header"
                  className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3"
                >
                  Meilleurs cotisants
                </Text>
                <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4">
                  {summary.contributionsByMember.slice(0, 5).map((member, index) => (
                    <View
                      key={member.userId}
                      className="flex-row flex-wrap gap-2 justify-between items-center mb-3"
                    >
                      <View className="flex-row items-center flex-1">
                        <View className="w-6 mr-3">
                          <Text className="text-gray-600 dark:text-gray-400 text-sm font-semibold tabular-nums">
                            {index + 1}
                          </Text>
                        </View>
                        <Text className="text-gray-700 dark:text-gray-200 flex-1">
                          {member.userName}
                        </Text>
                      </View>
                      <Text className="text-gray-900 dark:text-gray-50 font-medium tabular-nums">
                        {formatMoney(member.amount, currency)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Download Actions */}
            <View className="mb-6">
              <Text
                accessibilityRole="header"
                className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3"
              >
                Télécharger et partager
              </Text>

              <Button
                title="Télécharger PDF"
                iconName="file-pdf-o"
                onPress={handleDownloadPdf}
                loading={downloading}
                className="mb-3"
              />

              <Button
                title="Exporter Excel"
                iconName="file-excel-o"
                onPress={handleDownloadExcel}
                loading={downloading}
                variant="outline"
              />
            </View>
          </>
        ) : (
          <View className="items-center py-12">
            <Text className="text-gray-600 dark:text-gray-300">Aucune donnée disponible</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
