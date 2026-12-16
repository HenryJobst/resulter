import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { eventRouting } from '@/features/event/event-routing'
import { eventService } from '@/features/event/services/event.service'
import EventOverview from '@/features/event/widgets/EventOverview.vue'
import { createGlobalMountOptions } from '../../../helpers/testSetup'

const olv = { id: 1, name: 'OLV Potsdam' }
const ihw = { id: 2, name: 'IHW Alex' }

async function mountAt(url: string) {
    const empty = { template: '<div />' }
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/:locale/event', name: 'event-list', component: empty },
            { path: '/:locale/event/:id/results', name: 'event-results', component: empty },
        ],
    })
    await router.push(url)
    const base = createGlobalMountOptions()
    const wrapper = mount(EventOverview, {
        global: {
            plugins: [...base.plugins, router],
            stubs: {
                InputText: true,
                Select: true,
                Button: true,
                Message: { template: '<div><slot /></div>' },
            },
        },
    })
    await flushPromises()
    return wrapper
}

describe('eventOverview', () => {
    beforeEach(() => {
        vi.restoreAllMocks()
        vi.spyOn(eventService, 'getAllUnpaged').mockResolvedValue([
            {
                id: 1,
                name: 'Herbst-OL',
                startTime: new Date('2025-10-10'),
                organisations: [olv],
            },
            {
                id: 2,
                name: 'Nebel-Cup',
                startTime: new Date('2026-11-15'),
                organisations: [ihw],
            },
            {
                id: 3,
                name: 'Kiefern-OL',
                startTime: new Date('2026-02-21'),
                organisations: [olv],
            },
        ] as any)
    })

    const names = (wrapper: Awaited<ReturnType<typeof mountAt>>) =>
        wrapper.findAll('li .font-semibold').map(e => e.text())

    it('groups all competitions by year, newest first, each linked to its results', async () => {
        const wrapper = await mountAt('/de/event')

        expect(wrapper.findAll('h2').map(e => e.text())).toEqual(['2026', '2025'])
        expect(names(wrapper)).toEqual(['Nebel-Cup', 'Kiefern-OL', 'Herbst-OL'])
        expect(wrapper.find('li a').attributes('href')).toBe('/de/event/2/results')
        expect(wrapper.find('[role="status"]').text()).toBe('3 Wettkampf')
    })

    it('applies name, year and organisation from the URL', async () => {
        const wrapper = await mountAt('/de/event?q=ol&year=2026&org=1')

        expect(names(wrapper)).toEqual(['Kiefern-OL'])
    })

    it('says when the filters match nothing', async () => {
        const wrapper = await mountAt('/de/event?q=zzz')

        expect(wrapper.find('[role="status"]').text()).toBe('labels.no_data_filtered')
    })

    it('shows an error when the list cannot be loaded', async () => {
        vi.spyOn(eventService, 'getAllUnpaged').mockRejectedValue(new Error('500'))
        const wrapper = await mountAt('/de/event')

        expect(wrapper.text()).toContain('list_load_failed')
    })
})

describe('event list route', () => {
    it('is not rebuilt when a filter changes the query, so the search field keeps focus', () => {
        const list = eventRouting[0].children.find(r => r.name === 'event-list')

        expect(list?.meta?.keyByPath).toBe(true)
    })
})
