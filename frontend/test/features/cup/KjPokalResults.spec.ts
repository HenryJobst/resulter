import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import KjPokalResults from '@/features/cup/pages/KjPokalResults.vue'
import { EventService } from '@/features/event/services/event.service'
import { createGlobalMountOptions } from '../../helpers/testSetup'

describe('kjPokalResults', () => {
    it('links a score to the person in the competition results', async () => {
        vi.spyOn(EventService, 'getResultsById').mockResolvedValue({
            resultLists: [
                { id: 80, raceId: 5 },
            ],
        } as any)
        const open = vi.spyOn(window, 'open').mockReturnValue(null)
        const empty = { template: '<div />' }
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [
                { path: '/:locale/cup/results/:id', name: 'cup-results', component: empty },
                { path: '/:locale/event/:id/results', name: 'event-results', component: empty },
            ],
        })
        await router.push('/de/cup/results/16')
        const base = createGlobalMountOptions()
        const organisation = { id: 1, name: 'TSC' }
        const wrapper = mount(KjPokalResults, {
            props: {
                cupName: 'KJ 2026',
                eventRacesCupScores: [
                    {
                        event: { id: 73, name: 'Lauf' },
                        raceOrganisationGroupedCupScores: [
                            {
                                race: { id: 5 },
                                organisationScores: [
                                    {
                                        organisation,
                                        score: 7,
                                        personWithScores: [
                                            { personId: 9, score: 7, classShortName: 'D10' },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ] as any,
                overallScores: [
                    { organisation, score: 7, personWithScores: [] },
                ] as any,
                persons: {},
                cupStatistics: {} as any,
            },
            global: {
                plugins: [...base.plugins, router],
                stubs: { Panel: true, CupStatisticsWidget: true },
            },
        })
        await flushPromises()

        await wrapper.find('td button').trigger('click')

        expect(open).toHaveBeenCalledWith('/de/event/73/results?resultListId=80&classShortName=D10&personId=9', '_blank')
    })
})
