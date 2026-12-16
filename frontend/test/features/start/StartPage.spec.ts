import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'openvue/config'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { useErrorStore } from '@/features/common/stores/useErrorStore'
import StartPage from '@/features/start/StartPage.vue'
import de from '@/locales/de.json'

vi.mock('@/features/start/services/dashboard.service', () => ({
    useDashboardStatistics: () => ({
        data: ref({
            eventCount: 56,
            cupCount: 6,
            personCount: 1,
            organisationCount: 1,
            splitTimeCount: 1,
            raceCount: 63,
            certificateCount: 1,
        }),
        isLoading: ref(false),
        isError: ref(false),
        refetch: vi.fn(),
    }),
}))
vi.mock('@/features/generic/composables/useNavigation.ts', () => ({
    useNavigation: () => ({
        navigateTo: vi.fn(),
    }),
}))

function mountPage() {
    const pinia = createPinia()
    setActivePinia(pinia)
    return mount(StartPage, {
        global: {
            plugins: [
                pinia,
                PrimeVue,
                createI18n({
                    legacy: false,
                    locale: 'de',
                    messages: { de },
                }),
            ],
        },
    })
}

describe('start page', () => {
    it('shows each number once', () => {
        const text = mountPage().text()

        expect(text.match(/63/g)).toHaveLength(1)
        expect(text.match(/56/g)).toHaveLength(1)
    })

    it('has a message section only when there is something to report', async () => {
        const wrapper = mountPage()
        expect(wrapper.find('h2').exists()).toBe(false)

        useErrorStore().addError(new Error('boom'))
        await flushPromises()

        expect(wrapper.find('h2').exists()).toBe(true)
    })
})
