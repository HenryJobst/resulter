<script setup lang="ts">
import type { SportEvent } from '@/features/event/model/sportEvent'
import { useQuery } from '@tanstack/vue-query'
import Button from 'openvue/button'
import InputText from 'openvue/inputtext'
import Message from 'openvue/message'
import Select from 'openvue/select'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { eventService } from '@/features/event/services/event.service'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()

const eventsQuery = useQuery({
    queryKey: ['events', 'all'],
    queryFn: () => eventService.getAllUnpaged(t),
})

// The filters live in the URL: a filtered list can be shared and survives "back".
function urlFilter(key: 'q' | 'year' | 'org') {
    return computed({
        get: () => String(route.query[key] ?? ''),
        set: (value: string | null) => {
            router.replace({
                query: { ...route.query, [key]: value || undefined },
            })
        },
    })
}
const search = urlFilter('q')
const year = urlFilter('year')
const organisation = urlFilter('org')

const events = computed(() =>
    [
        ...(eventsQuery.data.value ?? []),
    ].sort((a, b) => time(b) - time(a)),
)

function time(event: SportEvent) {
    return event.startTime
        ? new Date(event.startTime).getTime()
        : 0
}

function yearOf(event: SportEvent) {
    return event.startTime
        ? String(new Date(event.startTime).getFullYear())
        : ''
}

const yearOptions = computed(() => [
    ...new Set(events.value.map(yearOf).filter(Boolean)),
])

const organisationOptions = computed(() => {
    const names = new Map<string, string>()
    events.value.forEach(e => e.organisations.forEach(o => names.set(String(o.id), o.name)))
    return [...names]
        .map(([id, name]) => ({ id, name }))
        .sort((a, b) => a.name.localeCompare(b.name, locale.value))
})

const groups = computed(() => {
    const needle = search.value.trim().toLocaleLowerCase(locale.value)
    const byYear = new Map<string, SportEvent[]>()
    events.value
        .filter(e =>
            (!needle || e.name.toLocaleLowerCase(locale.value).includes(needle))
            && (!year.value || yearOf(e) === year.value)
            && (!organisation.value || e.organisations.some(o => String(o.id) === organisation.value)),
        )
        .forEach((e) => {
            const key = yearOf(e)
            byYear.set(key, [
                ...(byYear.get(key) ?? []),
                e,
            ])
        })
    return [...byYear]
})

// Read out by screen readers: the region exists from the start, only its text changes.
const status = computed(() => {
    if (eventsQuery.status.value === 'pending')
        return t('messages.loading')
    if (eventsQuery.isError.value && !eventsQuery.data.value)
        return '' // the error message announces itself
    const count = groups.value.reduce((sum, [, items]) => sum + items.length, 0)
    if (count)
        return `${count} ${t('labels.event', count)}`
    return events.value.length
        ? t('labels.no_data_filtered')
        : t('labels.no_data')
})

function details(event: SportEvent) {
    const day = event.startTime
        ? new Date(event.startTime).toLocaleDateString(locale.value, { day: 'numeric', month: 'short' })
        : ''
    return [
        day,
        event.organisations.map(o => o.name).join(', '),
        event.hasSplitTimes
            ? t('labels.split_times')
            : '',
    ].filter(Boolean).join(' · ')
}

function clearFilters() {
    router.replace({ query: {} })
}
</script>

<template>
    <div class="max-w-3xl">
        <p role="status" class="sr-only">
            {{ status }}
        </p>
        <div class="flex flex-wrap gap-2 mb-4">
            <InputText
                v-model="search"
                type="search"
                class="w-full sm:flex-1"
                :placeholder="t('labels.filter_by_name')"
                :aria-label="t('labels.filter_by_name')"
            />
            <Select
                v-model="year"
                :options="yearOptions"
                class="flex-1 sm:flex-none sm:w-32"
                :placeholder="t('labels.year')"
                :aria-label="t('labels.year')"
                show-clear
            />
            <Select
                v-model="organisation"
                :options="organisationOptions"
                option-label="name"
                option-value="id"
                class="flex-1 min-w-0 sm:flex-none sm:w-64"
                :placeholder="t('labels.organisation', 1)"
                :aria-label="t('labels.organisation', 1)"
                show-clear
            />
        </div>

        <p v-if="eventsQuery.status.value === 'pending'">
            {{ t('messages.loading') }}
        </p>
        <Message v-else-if="eventsQuery.isError.value && !eventsQuery.data.value" severity="error" :closable="false">
            <div class="flex flex-wrap items-center gap-3">
                <span>{{ t('messages.list_load_failed') }}</span>
                <Button :label="t('labels.reload')" icon="pi pi-refresh" severity="secondary" outlined @click="eventsQuery.refetch()" />
            </div>
        </Message>
        <div v-else-if="!groups.length" class="flex flex-col items-start gap-3 py-6">
            <p>{{ events.length ? t('labels.no_data_filtered') : t('labels.no_data') }}</p>
            <Button
                v-if="events.length"
                :label="t('labels.clear_filters')"
                icon="pi pi-filter-slash"
                severity="secondary"
                size="small"
                @click="clearFilters"
            />
        </div>
        <section v-for="[groupYear, items] in groups" v-else :key="groupYear">
            <h2 class="year-heading">
                {{ groupYear || t('labels.without_date') }}
            </h2>
            <ul>
                <li v-for="event in items" :key="event.id" class="event-row">
                    <router-link
                        class="event-link"
                        :to="{ name: 'event-results', params: { id: event.id, locale: $route.params.locale } }"
                    >
                        <span class="event-name font-semibold">{{ event.name }}</span>
                        <span class="text-sm text-adaptive-secondary">{{ details(event) }}</span>
                    </router-link>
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

.event-row {
    border-bottom: 1px solid var(--p-content-border-color);
}

.event-link {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    padding: 0.625rem 0.25rem;
    overflow-wrap: anywhere;
}

.event-name {
    color: var(--p-primary-color);
}

.event-link:hover {
    background: var(--p-content-hover-background);
}
</style>
