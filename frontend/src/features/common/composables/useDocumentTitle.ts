import type { Ref } from 'vue'
import { useMutationObserver } from '@vueuse/core'
import { onMounted } from 'vue'

/**
 * Names the browser tab after the page's h1. Watching the DOM covers every page,
 * including names that arrive with the data and a change of language.
 */
export function useDocumentTitle(root: Readonly<Ref<HTMLElement | null>>) {
    function update() {
        const heading = root.value?.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()
        document.title = heading
            ? `${heading} – Resulter`
            : 'Resulter'
    }
    useMutationObserver(root, update, { childList: true, subtree: true, characterData: true })
    onMounted(update)
}
