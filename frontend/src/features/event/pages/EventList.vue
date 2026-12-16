<script setup lang="ts">
import type { GenericListColumn } from '@/features/generic/models/GenericListColumn'
import type { TableSettings } from '@/features/generic/models/table_settings'
import Button from 'openvue/button'
import Chip from 'openvue/chip'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { eventService } from '@/features/event/services/event.service'
import EventOverview from '@/features/event/widgets/EventOverview.vue'
import GenericList from '@/features/generic/pages/GenericList.vue'

const authStore = useAuthStore()
const { t } = useI18n() // same as `useI18n({ useScope: 'global' })`

const queryKey: string = 'events'
const entityLabel: string = 'event'
const settingStoreSuffix: string = 'event'
const listLabel = computed(() => t('labels.event', 2))
const columns: GenericListColumn[] = [
    {
        label: 'labels.name',
        field: 'name',
        class: 'col-name',
        type: 'custom',
        sortable: true,
        filterable: true,
        filterType: 'input',
        style: 'min-width: 18rem;',
    },
    {
        label: 'labels.date',
        field: 'startTime',
        class: 'col-date',
        type: 'date',
        sortable: true,
        style: 'width: 14rem; max-width: 14rem;',
    },
    {
        label: 'labels.organisation',
        field: 'organisations',
        class: 'col-organisation',
        type: 'list',
        sortable: false,
        style: 'min-width: 15rem;',
    },
    {
        label: 'labels.split_times',
        field: 'hasSplitTimes',
        class: 'col-split',
        type: 'custom',
        sortable: false,
        style: 'width: 8rem; max-width: 8rem;',
    },
]

const initialTableSettings: TableSettings = {
    first: 0,
    rows: 10,
    page: 0,
    paginator: true,
    paginatorPosition: 'both',
    rowsPerPageOptions: [5, 10, 20, 50, 100],
    sortMode: 'multiple',
    multiSortMeta: undefined,
    sortField: 'startTime',
    sortOrder: 0,
    nullSortOrder: 1,
    defaultSortOrder: 1,
    filters: undefined,
    removableSort: true,
    rowHover: true,
    stateStorage: 'session',
    stateKey: 'EventList',
    scrollable: true,
    stripedRows: true,
}
</script>

<template>
    <div v-if="!authStore.isAdmin">
        <h1 class="page-title">
            {{ listLabel }}
        </h1>
        <Button
            v-if="authStore.isAuthenticated"
            as="router-link"
            :to="{ name: 'event-import', params: { locale: $route.params.locale } }"
            class="mb-3"
            icon="pi pi-upload"
            :label="t('labels.import')"
            outlined
        />
        <EventOverview />
    </div>
    <GenericList
        v-else
        :entity-service="eventService"
        :query-key="queryKey"
        :list-label="listLabel"
        :entity-label="entityLabel"
        router-prefix="event"
        :settings-store-suffix="settingStoreSuffix"
        :columns="columns"
        changeable
        filter-display="row"
        :visible="true"
        :initial-table-settings="initialTableSettings"
    >
        <template #name="{ value, data }">
            <router-link class="event-link" :to="{ name: 'event-results', params: { id: data.id, locale: $route.params.locale } }">
                {{ value }}
            </router-link>
        </template>
        <template #organisations="{ value }">
            <Chip class="organisation-chip">
                <span class="organisation-name">{{ value?.name }}</span>
            </Chip>
        </template>
        <template #hasSplitTimes="{ value }">
            <i v-if="value" class="pi pi-check text-green-600" role="img" :aria-label="t('labels.split_times')" />
        </template>
        <template #extra_list_actions>
            <Button
                v-if="authStore.isAuthenticated"
                v-tooltip="t('labels.import')"
                as="router-link"
                :to="{ name: 'event-import', params: { locale: $route.params.locale } }"
                class="ml-2"
                icon="pi pi-upload"
                :aria-label="t('labels.import')"
                outlined
                raised
                rounded
            />
        </template>
        <template #extra_row_actions="{ value }">
            <Button
                v-tooltip="t('labels.results')"
                as="router-link"
                :to="{ name: 'event-results', params: { id: value.id, locale: $route.params.locale } }"
                icon="pi pi-list"
                class="mr-2"
                :aria-label="t('labels.results')"
                outlined
                raised
                rounded
            />
        </template>
    </GenericList>
</template>

<style scoped>
.event-link {
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.2em;
}

.page-title {
    font-size: 1.875rem;
    margin-bottom: 1rem;
}

/* Organisation Chip Styling */
.organisation-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    margin-right: 0.375rem;
    margin-bottom: 0.125rem;
    padding: 0.125rem 0.5rem;
    border-radius: 6px;
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(59, 130, 246, 0.02) 100%);
    border: 1px solid rgba(59, 130, 246, 0.2);
    font-size: 0.8125rem;
}

.organisation-name {
    font-weight: 500;
    color: rgb(var(--text-primary));
}

/* Force column widths */
:deep(.p-datatable-tbody > tr > td),
:deep(.p-datatable-thead > tr > th) {
    white-space: nowrap;
}

/* One block per competition where the table would scroll sideways (it needs about 1040px) */
:deep(.card) {
    container-type: inline-size;
}

@container (max-width: 1039px) {
    :deep(.p-datatable-table),
    :deep(.p-datatable-thead),
    :deep(.p-datatable-tbody) {
        display: block;
    }

    :deep(.p-datatable-thead > tr),
    :deep(.p-datatable-tbody > tr) {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
    }

    :deep(.p-datatable-thead > tr > th),
    :deep(.p-datatable-tbody > tr > td) {
        border: 0;
        white-space: normal;
    }

    :deep(.p-datatable-tbody > tr) {
        border-bottom: 1px solid var(--p-datatable-body-cell-border-color);
        padding: 0.5rem 0;
    }

    /* Column widths are inline styles */
    :deep(.col-name) {
        order: -1;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
    }

    :deep(.col-date),
    :deep(.col-organisation),
    :deep(.col-split) {
        width: auto !important;
        max-width: none !important;
        min-width: 0 !important;
    }

    :deep(.col-actions) {
        order: 1;
        width: 100%;
    }

    /* Head keeps only what sorts or filters */
    :deep(.p-datatable-thead .col-actions),
    :deep(.p-datatable-thead .col-organisation),
    :deep(.p-datatable-thead .col-split),
    :deep(.p-datatable-thead > tr:nth-child(2) .col-date) {
        display: none;
    }
}

/* Dark Mode */
@media (prefers-color-scheme: dark) {
    .organisation-chip {
        background: linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(59, 130, 246, 0.04) 100%);
        border-color: rgba(59, 130, 246, 0.25);
    }
}
</style>
