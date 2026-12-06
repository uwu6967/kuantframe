import { QuantframeApiTypes, TauriTypes } from "$types";
import { Loading } from "@components/Shared/Loading";
import { PatreonOverlay } from "@components/Shared/PatreonOverlay";
import { faCalendarDays } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslatePages } from "@hooks/useTranslate.hook";
import { Box, Select, Title } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import classes from "../../TradingAnalytics.module.css";
import { chartChrome, useChartPalette } from "../../chartTheme";
import { useQueries } from "./queries";
interface UserPanelProps {
  isActive?: boolean;
}

export const UserPanel = ({ isActive }: UserPanelProps = {}) => {
  const palette = useChartPalette();
  const chrome = chartChrome(palette);
  const queryData = useForm({
    initialValues: { group_by: "day" } as QuantframeApiTypes.WfmControllerGetUserActiveHistoryParams,
    validate: {
      to_date: (value: string | undefined) => {
        const fromDate = queryData.values.from_date;
        if (!fromDate) return true;
        const to_date = dayjs(value).format("YYYY-MM-DD");
        if (dayjs(to_date).diff(dayjs(fromDate), "day") > 90) return true;
        if (!dayjs(to_date).isBefore(dayjs().subtract(1, "day"))) return true;
        return false;
      },
    },
  });
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslatePages(`trading_analytics.${key}`, { ...context }, i18Key);
  const useTranslateTabUser = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslate(`tabs.user.${key}`, { ...context }, i18Key);
  const useTranslateFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateTabUser(`fields.${key}`, { ...context }, i18Key);
  // States
  const [dates, setDates] = useState<[string | null, string | null]>([null, null]);
  // Series switched off from the legend (index = dataset order below).
  const [hidden, setHidden] = useState<boolean[]>([false, false]);

  // Queries
  const { paginationQuery } = useQueries({ queryData: queryData.values, isActive });
  useEffect(() => {
    if (dates[0] && dates[1] && dates[0] > dates[1]) return;
    if (dates[0]) queryData.setFieldValue("from_date", dates[0]);
    if (dates[1]) queryData.setFieldValue("to_date", dates[1]);
  }, [dates]);

  const series = [
    { label: useTranslateTabUser("chart.datasets.registered_users"), color: palette.positive },
    { label: useTranslateTabUser("chart.datasets.active_users"), color: palette.info },
  ];

  return (
    <Box className={classes.view}>
      <PatreonOverlay permission={TauriTypes.PermissionsFlags.WFM_USER_ACTIVE_HISTORY} tier="T1+" />
      <Box className={classes.split}>
        <Box className={`kf-panel ${classes.panel}`}>
          <Box className={`kf-head ${classes.panelHead}`}>
            <span className="kf-diamond" />
            <Title order={4} className="kf-title">
              {useTranslateTabUser("title")}
            </Title>
            <div className={classes.legend}>
              {series.map((entry, index) => (
                <button
                  type="button"
                  key={entry.label}
                  className={classes.legendKey}
                  aria-pressed={!hidden[index]}
                  style={{ ["--key" as string]: entry.color }}
                  onClick={() => setHidden((prev) => prev.map((value, i) => (i === index ? !value : value)))}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </Box>
          <Box className={classes.chart}>
            {paginationQuery.data && (
              <div className={classes.chartCanvas}>
                <Bar
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: "index", intersect: false },
                    scales: {
                      x: {
                        grid: { display: false },
                        border: chrome.border,
                        ticks: { ...chrome.ticks, maxRotation: 0, autoSkip: true, autoSkipPadding: 18 },
                      },
                      y: {
                        grid: chrome.grid,
                        border: { display: false },
                        ticks: { ...chrome.ticks, padding: 8 },
                      },
                    },
                    plugins: {
                      legend: { display: false },
                      tooltip: chrome.tooltip,
                    },
                  }}
                  data={{
                    labels: paginationQuery.data?.labels || [],
                    datasets: [
                      {
                        label: series[0].label,
                        data: paginationQuery.data?.registered_users_chart || [],
                        backgroundColor: series[0].color,
                        borderRadius: 1,
                        maxBarThickness: 22,
                        hidden: hidden[0],
                      },
                      {
                        label: series[1].label,
                        data: paginationQuery.data?.total_users_chart || [],
                        backgroundColor: series[1].color,
                        borderRadius: 1,
                        maxBarThickness: 22,
                        hidden: hidden[1],
                      },
                    ],
                  }}
                />
              </div>
            )}
            {!paginationQuery.data && !paginationQuery.isFetching && (
              <div className={`kf-empty ${classes.chartEmpty}`}>
                <FontAwesomeIcon icon={faCalendarDays} />
                <span>{useTranslateFields("date_range.placeholder")}</span>
              </div>
            )}
            {paginationQuery.isFetching && <Loading />}
          </Box>
        </Box>
        <Box className={`kf-panel ${classes.panel} ${classes.controls}`} data-kf-quiet>
          <Select
            allowDeselect={false}
            label={useTranslateFields("group_by.label")}
            data={[
              { value: "day", label: useTranslateFields("group_by.options.day") },
              { value: "hour", label: useTranslateFields("group_by.options.hour") },
            ]}
            value={queryData.values.group_by}
            onChange={(value) => queryData.setFieldValue("group_by", value as any)}
            error={queryData.errors.group_by}
          />
          <DatePickerInput
            required
            label={useTranslateFields("date_range.label")}
            placeholder={useTranslateFields("date_range.placeholder")}
            minDate={dayjs().subtract(90, "day").format("YYYY-MM-DD")}
            maxDate={dayjs().subtract(1, "day").format("YYYY-MM-DD")}
            type="range"
            valueFormat="YYYY MMM DD"
            value={dates}
            onChange={setDates}
            error={queryData.errors.from_date || queryData.errors.to_date}
          />
        </Box>
      </Box>
    </Box>
  );
};
