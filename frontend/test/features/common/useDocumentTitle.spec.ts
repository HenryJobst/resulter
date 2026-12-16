import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, ref, useTemplateRef } from 'vue'
import { useDocumentTitle } from '@/features/common/composables/useDocumentTitle'

describe('useDocumentTitle', () => {
    it('names the page after its h1 and falls back to the app name', async () => {
        const heading = ref('')
        const Page = defineComponent({
            setup() {
                useDocumentTitle(useTemplateRef<HTMLElement>('root'))
                return { heading }
            },
            template: '<main ref="root"><h1 v-if="heading">\n  {{ heading }}\n</h1></main>',
        })
        mount(Page, { attachTo: document.body })
        await flushPromises()
        expect(document.title).toBe('Resulter')

        heading.value = 'Cups'
        await flushPromises()
        expect(document.title).toBe('Cups – Resulter')

        heading.value = 'Herbst-OL   - Ergebnisse'
        await flushPromises()
        expect(document.title).toBe('Herbst-OL - Ergebnisse – Resulter')

        heading.value = ''
        await flushPromises()
        expect(document.title).toBe('Resulter')
    })
})
