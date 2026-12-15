import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'openvue/config'
import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import EventResults from '@/features/event/pages/EventResults.vue'
import { EventService } from '@/features/event/services/event.service'
import de from '@/locales/de.json'

// literals: imported locale files arrive precompiled, not as strings
const RELOAD = 'Neu laden'
const LOAD_FAILED = 'Die Ergebnisse konnten nicht geladen werden.'
const NO_RESULTS = 'Zu diesem Wettkampf gibt es keine Ergebnisse.'

vi.mock('@/features/event/services/event.service', () => ({
    EventService: {
        getResultsById: vi.fn(),
        getCupScores: vi.fn(async () => []),
    },
    eventService: {
        getById: vi.fn(async () => ({ name: 'Testlauf' })),
    },
}))
vi.mock('@/features/course/services/course.service', () => ({
    courseService: {
        getAllUnpaged: vi.fn(async () => []),
    },
}))
vi.mock('@/features/race/services/race.service', () => ({
    raceService: {
        getAllUnpaged: vi.fn(async () => [
            { id: 10, name: 'Sprint' },
        ]),
    },
}))

const getResults = vi.mocked(EventService.getResultsById)

function resultList(id: number, raceId: number, raceNumber: number) {
    return {
        id,
        eventId: 1,
        raceId,
        createTime: new Date('2026-05-01'),
        classResults: [
            {
                shortName: 'H21',
                name: 'H21',
                personResults: [
                    { personId: 1, raceNumber },
                ],
            },
        ],
    }
}

async function mountPage(...resultLists: ReturnType<typeof resultList>[]) {
    if (resultLists.length > 0)
        getResults.mockResolvedValue({ resultLists } as any)
    const wrapper = mount(EventResults, {
        props: { id: '1' },
        global: {
            plugins: [
                createPinia(),
                PrimeVue,
                createI18n({
                    legacy: false,
                    locale: 'de',
                    messages: { de },
                }),
                createRouter({
                    history: createMemoryHistory(),
                    routes: [
                        { path: '/', component: {} },
                    ],
                }),
                [
                    VueQueryPlugin,
                    {
                        queryClient: new QueryClient({
                            defaultOptions: {
                                queries: { retry: false },
                            },
                        }),
                    },
                ],
            ],
            directives: { tooltip: {} },
            stubs: { EventResultTable: true },
        },
    })
    await flushPromises()
    return wrapper
}

describe('event results page', () => {
    beforeEach(() => getResults.mockReset())

    it('says so when loading fails and loads again on request', async () => {
        getResults.mockRejectedValue(new Error('offline'))
        const wrapper = await mountPage()

        expect(wrapper.text()).toContain(LOAD_FAILED)
        expect(wrapper.find('h1').text()).toBe('Ergebnisse')

        getResults.mockResolvedValue({
            resultLists: [
                resultList(1, 10, 0),
            ],
        } as any)
        await wrapper.findAll('button').find(b => b.text() === RELOAD)!.trigger('click')
        await flushPromises()

        expect(wrapper.text()).not.toContain(LOAD_FAILED)
    })

    it('says so when an event has no results', async () => {
        getResults.mockResolvedValue({ resultLists: [] } as any)
        const wrapper = await mountPage()

        expect(wrapper.text()).toContain(NO_RESULTS)
    })

    it('opens a class only in the result list that was clicked', async () => {
        const wrapper = await mountPage(resultList(1, 10, 1), resultList(2, 11, 2))
        const toggles = wrapper.findAll('.p-tree-node-toggle-button')
        expect(toggles).toHaveLength(2)

        await toggles[0]!.trigger('click')
        await flushPromises()

        const expanded = wrapper.findAll('[role="treeitem"]').map(n => n.attributes('aria-expanded'))
        expect(expanded.filter(v => v === 'true')).toHaveLength(1)
    })

    it('keeps the race name for a race without a number', async () => {
        const wrapper = await mountPage(resultList(1, 10, 0))

        expect(wrapper.text()).toContain('Sprint, erstellt')
    })
})
