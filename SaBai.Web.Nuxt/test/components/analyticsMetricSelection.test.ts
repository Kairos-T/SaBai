import { defineComponent, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { METRICS, SUMMARY_KEYS, type DayStats, type MetricKey } from '~/utils/analytics'
import SummaryTiles from '~/components/analytics/SummaryTiles.vue'
import DailyBarChart from '~/components/analytics/DailyBarChart.vue'
import { mountWithApp, settle, waitFor } from './support'

const day = Object.fromEntries([
  ['date', '2026-12-10'],
  ...METRICS.map((metric, i) => [metric.key, i + 1]),
]) as unknown as DayStats

const Harness = defineComponent({
  components: { SummaryTiles, DailyBarChart },
  setup() {
    return { metric: ref<MetricKey>('patientsSeen'), day }
  },
  template: `<SummaryTiles v-model:metric="metric" :totals="day" :compared="day" />
    <DailyBarChart v-model:metric="metric" :days="[day]" :compared="[day]" />`,
})

describe('analytics summary chart selection', () => {
  it('selects every headline metric in the chart without changing comparison totals', async () => {
    const { wrapper } = mountWithApp(Harness, {})
    await settle()
    await waitFor(
      () => wrapper.find('select').exists() && wrapper.findAll('button[aria-label^="Chart "]').length === SUMMARY_KEYS.length,
      'chart selector and summary numbers',
    )
    for (const key of SUMMARY_KEYS) {
      const info = METRICS.find(metric => metric.key === key)!
      const button = wrapper.get(`button[aria-label="Chart ${info.label}"]`)
      await button.trigger('click')
      expect(button.attributes('aria-pressed')).toBe('true')
      expect(wrapper.getComponent(DailyBarChart).props('metric')).toBe(key)
      expect(wrapper.text()).toContain(`${info.label} per day`)
      expect(wrapper.getComponent(SummaryTiles).props('compared')).toEqual(day)
    }
  })

  it('keeps headline selection synchronized with desktop and mobile chart controls', async () => {
    const { wrapper } = mountWithApp(Harness, {})
    await settle()
    await waitFor(
      () => wrapper.find('select').exists() && wrapper.findAll('button[aria-label^="Chart "]').length === SUMMARY_KEYS.length,
      'chart selector and summary numbers',
    )
    const dentalTab = wrapper.findAll('button').find(button => button.text() === 'Dental')!
    await dentalTab.trigger('click')
    expect(wrapper.get('button[aria-label="Chart Dental"]').attributes('aria-pressed')).toBe('true')
    await wrapper.get('select').setValue('eyesight')
    expect(wrapper.get('button[aria-label="Chart Vision"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('button[aria-label="Chart Dental"]').attributes('aria-pressed')).toBe('false')
    expect(wrapper.text()).toContain('Vision per day')
  })
})
