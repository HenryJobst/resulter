import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { cupService } from '@/features/cup/services/cup.service'
import CupOverview from '@/features/cup/widgets/CupOverview.vue'
import { createGlobalMountOptions } from '../../helpers/testSetup'

async function mountList() {
    const empty = { template: '<div />' }
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/:locale/cup', name: 'cup-list', component: empty },
            { path: '/:locale/cup/results/:id', name: 'cup-results', component: empty },
            { path: '/:locale/event/results/:id', name: 'event-results', component: empty },
        ],
    })
    await router.push('/de/cup')
    const base = createGlobalMountOptions()
    const wrapper = mount(CupOverview, {
        global: {
            plugins: [...base.plugins, router],
            stubs: {
                Button: true,
                Message: { template: '<div><slot /></div>' },
            },
        },
    })
    await flushPromises()
    return wrapper
}

describe('cupOverview', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
    })

    it('groups cups by year, newest first, each cup and its competitions linked to their results', async () => {
        vi.spyOn(cupService, 'getAllUnpaged').mockResolvedValue([
            {
                id: 1,
                name: 'NOR 2025',
                type: null,
                year: 2025,
                events: [],
            },
            {
                id: 2,
                name: 'NOR 2026',
                type: null,
                year: 2026,
                events: [],
            },
            {
                id: 3,
                name: 'Nebel-Cup 2026',
                type: null,
                year: 2026,
                events: [
                    { id: 7, name: 'Nebel-Lauf 1' },
                ],
            },
        ])
        const wrapper = await mountList()

        expect(wrapper.findAll('h2').map(e => e.text())).toEqual(['2026', '2025'])
        expect(wrapper.findAll('.cup-link').map(e => e.text())).toEqual(['Nebel-Cup 2026', 'NOR 2026', 'NOR 2025'])
        expect(wrapper.find('.cup-link').attributes('href')).toBe('/de/cup/results/3')
        expect(wrapper.find('.event-links a').attributes('href')).toBe('/de/event/results/7')
        expect(wrapper.find('[role="status"]').text()).toBe('3 Cup')
    })

    it('shows an error when the list cannot be loaded', async () => {
        vi.spyOn(cupService, 'getAllUnpaged').mockRejectedValue(new Error('500'))
        const wrapper = await mountList()

        expect(wrapper.text()).toContain('list_load_failed')
    })
})
