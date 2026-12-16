<script setup lang="ts">
import type { Cup } from '@/features/cup/model/cup'
import { useQuery } from '@tanstack/vue-query'
import Button from 'openvue/button'
import Message from 'openvue/message'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { cupService } from '@/features/cup/services/cup.service'

const { t, locale } = useI18n()

const cupsQuery = useQuery({
    queryKey: ['cups', 'all'],
    queryFn: () => cupService.getAllUnpaged(t),
})

const groups = computed(() => {
    const byYear = new Map<number, Cup[]>()
    ;[
        ...(cupsQuery.data.value ?? []),
    ]
        .sort((a, b) => b.year - a.year || a.name.localeCompare(b.name, locale.value))
        .forEach(cup => byYear.set(cup.year, [
            ...(byYear.get(cup.year) ?? []),
            cup,
        ]))
    return [...byYear]
})

// Read out by screen readers: the region exists from the start, only its text changes.
const status = computed(() => {
    if (cupsQuery.status.value === 'pending')
        return t('messages.loading')
    if (cupsQuery.isError.value && !cupsQuery.data.value)
        return '' // the error message announces itself
    const count = cupsQuery.data.value?.length ?? 0
    return count
        ? `${count} ${t('labels.cup', count)}`
        : t('labels.no_data')
})
</script>

<template>
    <div class="max-w-3xl">
        <p role="status" class="sr-only">
            {{ status }}
        </p>
        <p v-if="cupsQuery.status.value === 'pending'">
            {{ t('messages.loading') }}
        </p>
        <Message v-else-if="cupsQuery.isError.value && !cupsQuery.data.value" severity="error" :closable="false">
            <div class="flex flex-wrap items-center gap-3">
                <span>{{ t('messages.list_load_failed') }}</span>
                <Button :label="t('labels.reload')" icon="pi pi-refresh" severity="secondary" outlined @click="cupsQuery.refetch()" />
            </div>
        </Message>
        <p v-else-if="!groups.length">
            {{ t('labels.no_data') }}
        </p>
        <section v-for="[year, cups] in groups" v-else :key="year">
            <h2 class="year-heading">
                {{ year }}
            </h2>
            <ul>
                <li v-for="cup in cups" :key="cup.id" class="cup-row">
                    <router-link
                        class="cup-link"
                        :to="{ name: 'cup-results', params: { id: cup.id, locale: $route.params.locale } }"
                    >
                        {{ cup.name }}
                    </router-link>
                    <ul v-if="cup.events.length" class="event-links" :aria-label="t('labels.event', 2)">
                        <li v-for="event in cup.events" :key="event.id">
                            <router-link :to="{ name: 'event-results', params: { id: event.id, locale: $route.params.locale } }">
                                {{ event.name }}
                            </router-link>
                        </li>
                    </ul>
                </li>
            </ul>
        </section>
    </div>
</template>

<style scoped>
.year-heading {
    font-size: 1.25rem;
    margin: 1.5rem 0 0.25rem;
}

.cup-row {
    border-bottom: 1px solid var(--p-content-border-color);
    padding: 0.625rem 0.25rem;
    overflow-wrap: anywhere;
}

.cup-link {
    display: block;
    font-size: 1.125rem;
    font-weight: 600;
    padding-block: 0.125rem;
}

.event-links {
    display: flex;
    flex-wrap: wrap;
    column-gap: 1.25rem;
    padding-left: 0.75rem;
    font-size: 0.875rem;
    color: var(--p-text-muted-color);
}

.event-links a {
    display: inline-block;
    padding-block: 0.25rem;
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

.cup-link:hover,
.event-links a:hover {
    background: var(--p-content-hover-background);
}
</style>
