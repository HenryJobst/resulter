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

    it('groups cups by year, newest first, each linked to its results', async () => {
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
                events: [],
            },
        ])
        const wrapper = await mountList()

        expect(wrapper.findAll('h2').map(e => e.text())).toEqual(['2026', '2025'])
        expect(wrapper.findAll('li .font-semibold').map(e => e.text())).toEqual(['Nebel-Cup 2026', 'NOR 2026', 'NOR 2025'])
        expect(wrapper.find('li a').attributes('href')).toBe('/de/cup/results/3')
    })

    it('shows an error when the list cannot be loaded', async () => {
        vi.spyOn(cupService, 'getAllUnpaged').mockRejectedValue(new Error('500'))
        const wrapper = await mountList()

        expect(wrapper.text()).toContain('list_load_failed')
    })
})
