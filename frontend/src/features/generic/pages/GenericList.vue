<script setup lang="ts">
import type { DataTablePageEvent, DataTableSortEvent } from 'openvue/datatable'
import type { GenericListColumn } from '@/features/generic/models/GenericListColumn'
import type { RestPageResult } from '@/features/generic/models/rest_page_result'
import type { TableSettings } from '@/features/generic/models/table_settings'
import type { IGenericService } from '@/features/generic/services/IGenericService'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useDebounceFn } from '@vueuse/core'
import Button from 'openvue/button'
import Column from 'openvue/column'
import DataTable from 'openvue/datatable'
import InputText from 'openvue/inputtext'
import Message from 'openvue/message'
import { useConfirm } from 'openvue/useconfirm'
import { useToast } from 'openvue/usetoast'
import { computed, useSlots } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatDate, formatTime, formatYear } from '@/features/generic/services/GenericFunctions'
import { settingsStoreFactory } from '@/features/generic/stores/settings.store'
import { toastDisplayDuration } from '@/utils/constants'
import { getValueByPath, truncateString } from '@/utils/tools'

const props = defineProps({
    entityService: Object as () => IGenericService<any>,
    settingsStoreSuffix: {
        type: String,
        required: true,
    },
    queryKey: {
        type: String,
        required: true,
    },
    listLabel: String,
    entityLabel: String,
    routerPrefix: String,
    columns: Array as () => GenericListColumn[],
    changeable: Boolean,
    // One block per row where there is little room; the title column needs class 'col-title'
    stacked: Boolean,
    visible: {
        type: Boolean,
        required: false,
        default: false,
    },
    newEnabled: {
        type: Boolean,
        required: false,
        default: true,
    },
    editEnabled: {
        type: Boolean,
        required: false,
        default: true,
    },
    deleteEnabled: {
        type: Boolean,
        required: false,
        default: true,
    },
    enumTypeLabelPrefixes: Map<string, string>,
    filterDisplay: {
        type: String as () => 'menu' | 'row' | undefined,
        required: false,
    },
    initialTableSettings: {
        type: Object as () => TableSettings,
        required: false,
    },
})

const { t, locale } = useI18n()
const slots = useSlots()

const useSettingsStore = settingsStoreFactory(props.settingsStoreSuffix, props.initialTableSettings)
const settingsStore = useSettingsStore()

// Initialize filters BEFORE useQuery to prevent double query execution
props.columns?.forEach((col) => {
    const filters = settingsStore.settings.filters
    if (col.filterable && filters) {
        if (filters && !(col.field in filters)) {
            filters[col.field] = {
                value: null,
                matchMode: col.filterMatchMode || 'contains',
            }
        }
    }
})

const queryClient = useQueryClient()

const queryKeys = computed(() => {
    return [
        props.queryKey,
        // TODO: hier und bei allen Queries muss wahrscheinlich der aktuelle DB-Identifier mit rein, oder?
        settingsStore.settings.page,
        settingsStore.settings.rows,
        settingsStore.settings.multiSortMeta,
        settingsStore.settings.sortMode,
        settingsStore.settings.sortOrder,
        settingsStore.settings.nullSortOrder,
        settingsStore.settings.defaultSortOrder,
        settingsStore.settings.filters,
        settingsStore.settings.removableSort,
        settingsStore.settings.rowHover,
        settingsStore.settings.stateStorage,
        settingsStore.settings.stateKey,
        settingsStore.settings.scrollable,
        settingsStore.settings.stripedRows,
    ]
})

const entityQuery = useQuery({
    queryKey: queryKeys,
    queryFn: () => {
        return props.entityService?.getAll(t, settingsStore.settings)
    },
})

const dataValue = computed((): RestPageResult<any> | undefined => {
    if (entityQuery.data && entityQuery.data.value) {
        return entityQuery.data.value as unknown as RestPageResult<any>
    }
    else {
        return undefined
    }
})

// A failed refetch keeps the rows we already have.
const loadFailed = computed(() => entityQuery.status.value === 'error' && !dataValue.value)

const toast = useToast()
const confirm = useConfirm()

const deleteMutation = useMutation({
    mutationFn: (id: number) => props.entityService!.deleteById(id, t),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: queryKeys })
        toast.add({
            severity: 'info',
            summary: t('messages.success'),
            detail: t('messages.entity_deleted', { entity: props.entityLabel }),
            life: toastDisplayDuration,
        })
    },
})

function deleteEntity(id: number) {
    confirm.require({
        header: t('messages.delete_confirm_header'),
        message: t('messages.delete_confirm_message', { entity: props.entityLabel }),
        icon: 'pi pi-trash',
        acceptLabel: t('labels.delete'),
        rejectLabel: t('labels.cancel'),
        acceptSeverity: 'danger',
        accept: () => deleteMutation.mutate(id),
    })
}

function reload() {
    entityQuery.refetch()
    deleteMutation.reset()
}

function isFilterValueActive(value: unknown): boolean {
    if (value === null || value === undefined) {
        return false
    }

    if (typeof value === 'string') {
        return value.trim().length > 0
    }

    if (Array.isArray(value)) {
        return value.length > 0
    }

    return true
}

const hasActiveFilters = computed(() => {
    const filters = settingsStore.settings.filters
    if (!filters) {
        return false
    }

    return Object.values(filters).some((filter: any) => {
        if (!filter) {
            return false
        }

        if ('constraints' in filter && Array.isArray(filter.constraints)) {
            return filter.constraints.some((constraint: any) => isFilterValueActive(constraint?.value))
        }

        return isFilterValueActive(filter.value)
    })
})

function clearAllFilters() {
    const filters = settingsStore.settings.filters
    if (!filters) {
        return
    }

    Object.values(filters).forEach((filter: any) => {
        if (!filter) {
            return
        }

        if ('constraints' in filter && Array.isArray(filter.constraints)) {
            filter.constraints.forEach((constraint: any) => {
                if (constraint) {
                    constraint.value = null
                }
            })
            return
        }

        filter.value = null
    })

    settingsStore.settings.first = 0
    settingsStore.settings.page = 0
}

function pageChanged(e: DataTablePageEvent) {
    /* console.log(`Page: ${e.page}`)
    console.log(`Rows: ${e.rows}`)
    console.log(`Multi-Sort-Meta: ${prettyPrint(e.multiSortMeta)}`)
    console.log(`Pageable: ${prettyPrint(settingsStore.settings.paginator)}`)
    console.log(`Paginator position: ${prettyPrint(settingsStore.settings.paginatorPosition)}`)
    */
    settingsStore.settings.first = e.first
    settingsStore.setPage(e.page)
    settingsStore.settings.rows = e.rows
    settingsStore.settings.multiSortMeta = e.multiSortMeta
}

function sortChanged(e: DataTableSortEvent) {
    /*
    console.log(`Rows: ${prettyPrint(e.rows)}`)
    console.log(`Multi-Sort-Meta: ${prettyPrint(e.multiSortMeta)}`)
    console.log(`Pageable: ${prettyPrint(settingsStore.settings.paginator)}`)
    console.log(`Paginator position: ${prettyPrint(settingsStore.settings.paginatorPosition)}`)
     */
    settingsStore.settings.first = e.first
    settingsStore.settings.page = e.first / e.rows
    settingsStore.settings.rows = e.rows
    settingsStore.settings.multiSortMeta = e.multiSortMeta
    settingsStore.settings.sortField = e.sortField
    settingsStore.settings.sortOrder = e.sortOrder
}

function getSortable(col: GenericListColumn) {
    // console.log('Get sortable for ' + col.field + ':' + col.sortable)
    return col?.sortable ?? false
}

const FILTER_INPUT_DELAY = 800
const debouncedFilterInput = useDebounceFn((_filterModel: any, filterCallback: () => void) => {
    filterCallback()
}, FILTER_INPUT_DELAY)
</script>

<template>
    <div v-if="props.visible">
        <h1>{{ props.listLabel }}</h1>
        <div class="flex justify-content-between my-2">
            <div v-if="props.newEnabled" class="flex justify-content-start">
                <Button
                    v-if="changeable"
                    v-tooltip.right="t('labels.new')"
                    as="router-link"
                    :to="{ name: `${props.routerPrefix}-new`, params: { locale: $route.params.locale } }"
                    icon="pi pi-plus"
                    :aria-label="t('labels.new')"
                    outlined
                    raised
                    rounded
                />
                <slot name="extra_list_actions" />
            </div>
            <Button
                v-tooltip.left="t('labels.reload')"
                icon="pi pi-refresh"
                :aria-label="t('labels.reload')"
                outlined
                raised
                rounded
                severity="secondary"
                @click="reload"
            />
        </div>
        <Message v-if="loadFailed" severity="error" :closable="false" class="mb-2">
            <div class="flex flex-wrap items-center gap-3">
                <span>{{ t('messages.list_load_failed') }}</span>
                <Button :label="t('labels.reload')" icon="pi pi-refresh" severity="secondary" outlined @click="reload" />
            </div>
        </Message>
        <div class="card" :class="{ stacked: props.stacked }">
            <DataTable
                v-if="props.visible"
                v-model:filters="settingsStore.settings.filters"
                :loading="entityQuery.status.value === 'pending' || deleteMutation.status.value === 'pending' || (dataValue?.content === undefined && !loadFailed)"
                :value="dataValue?.content"
                :paginator="settingsStore.settings.paginator"
                :always-show-paginator="false"
                :rows-per-page-options="settingsStore.settings.rowsPerPageOptions"
                :paginator-position="settingsStore.settings.paginatorPosition"
                :first="settingsStore.settings.first"
                :rows="settingsStore.settings.rows"
                :total-records="dataValue?.page.totalElements"
                :sort-mode="settingsStore.settings.sortMode"
                :multi-sort-meta="settingsStore.settings.multiSortMeta"
                :sort-field="settingsStore.settings.sortField"
                :sort-order="settingsStore.settings.sortOrder ?? undefined"
                :null-sort-order="settingsStore.settings.nullSortOrder"
                :default-sort-order="settingsStore.settings.defaultSortOrder"
                :removable-sort="settingsStore.settings.removableSort"
                :row-hover="settingsStore.settings.rowHover"
                :state-storage="settingsStore.settings.stateStorage"
                :state-key="settingsStore.settings.stateKey"
                :scrollable="settingsStore.settings.scrollable"
                :striped-rows="settingsStore.settings.stripedRows"
                :filter-display="props.filterDisplay"
                :lazy="true"
                size="small"
                class="p-datatable-sm"
                @page="pageChanged"
                @sort="sortChanged"
            >
                <!-- ... Action columns ... -->
                <Column
                    v-if="slots.extra_row_actions || (props.changeable && (props.editEnabled || props.deleteEnabled))"
                    class="col-actions text-left"
                    :header="t('labels.action', 2)"
                >
                    <template #body="{ data }">
                        <div class="flex items-center">
                            <slot name="extra_row_actions" :value="data" />
                            <Button
                                v-if="props.editEnabled && changeable"
                                v-tooltip="t('labels.edit')"
                                as="router-link"
                                :to="{ name: `${props.routerPrefix}-edit`, params: { id: data.id, locale: $route.params.locale } }"
                                icon="pi pi-pencil"
                                class="mr-2"
                                :aria-label="t('labels.edit')"
                                outlined
                                raised
                                rounded
                            />
                            <Button
                                v-if="props.deleteEnabled && changeable"
                                v-tooltip="t('labels.delete')"
                                icon="pi pi-trash"
                                class="mr-2"
                                severity="danger"
                                outlined
                                raised
                                rounded
                                :aria-label="t('labels.delete')"
                                @click="deleteEntity(data.id)"
                            />
                        </div>
                    </template>
                </Column>
                <!-- Add Columns Here -->
                <Column
                    v-for="col in props.columns"
                    :key="col.field"
                    :field="col.field"
                    :header="col.label_count ? t(col.label, col.label_count) : t(col.label)"
                    :sortable="getSortable(col)"
                    :class="col.class || ''"
                    :style="col.style || ''"
                >
                    <template v-if="col.type === 'list'" #body="slotProps">
                        <div
                            v-for="(item, index) in slotProps.data[col.field]"
                            :key="`item-${index}`"
                        >
                            <template v-if="$slots[col.field]">
                                <slot :name="col.field" :value="item" />
                            </template>
                        </div>
                    </template>
                    <template v-else-if="col.type === 'id'" #body="slotProps">
                        <template v-if="$slots[col.field]">
                            <slot :name="col.field" :value="slotProps.data[col.field]" />
                        </template>
                    </template>
                    <template v-else-if="col.type === 'date'" #body="slotProps">
                        {{ formatDate(slotProps.data[col.field], locale) }}
                    </template>
                    <template v-else-if="col.type === 'year'" #body="slotProps">
                        {{ formatYear(slotProps.data[col.field], locale) }}
                    </template>
                    <template v-else-if="col.type === 'time'" #body="slotProps">
                        {{ formatTime(slotProps.data[col.field], locale) }}
                    </template>
                    <template v-else-if="col.type === 'enum'" #body="slotProps">
                        {{
                            t(
                                (enumTypeLabelPrefixes
                                    ? enumTypeLabelPrefixes.get(col.field)
                                    : '') + slotProps.data[col.field].id.toUpperCase(),
                            )
                        }}
                    </template>
                    <template v-else-if="col.type === 'image'" #body="slotProps">
                        <img
                            v-if="slotProps.data && col.field"
                            :src="`data:image/jpeg;base64,${getValueByPath(slotProps.data, col.field)}`"
                            :alt="t('labels.preview')"
                            style="width: 100px"
                        >
                    </template>
                    <template v-else-if="col.type === 'custom'" #body="slotProps">
                        <template v-if="$slots[col.field]">
                            <slot :name="col.field" :value="slotProps.data[col.field]" :data="slotProps.data" />
                        </template>
                    </template>
                    <template v-else-if="col.type === undefined" #body="slotProps">
                        {{ truncateString(slotProps.data, col.field, col.truncate || 1000) }}
                    </template>
                    <template v-if="col.filterable" #filter="{ filterModel, filterCallback }">
                        <div v-if="filterModel" class="w-full">
                            <InputText
                                v-model="filterModel.value"
                                type="text"
                                class="p-column-filter w-full"
                                :aria-label="t('labels.filter_by_column', { column: col.label_count ? t(col.label, col.label_count) : t(col.label) })"
                                @input="debouncedFilterInput(filterModel, filterCallback)"
                            />
                        </div>
                    </template>
                </Column>
                <template #empty>
                    <div v-if="!loadFailed" class="flex flex-col items-center gap-3 py-12 text-adaptive-secondary">
                        <i
                            :class="hasActiveFilters ? 'pi pi-filter-slash text-5xl opacity-30' : 'pi pi-inbox text-5xl opacity-30'"
                        />
                        <p class="text-base font-medium">
                            {{ t('labels.no_data') }}
                        </p>
                        <template v-if="hasActiveFilters">
                            <p class="text-sm opacity-70">
                                {{ t('labels.no_data_filtered') }}
                            </p>
                            <Button
                                :label="t('labels.clear_filters')"
                                icon="pi pi-filter-slash"
                                severity="secondary"
                                size="small"
                                @click="clearAllFilters"
                            />
                        </template>
                        <p v-else-if="props.changeable && props.newEnabled" class="text-sm opacity-70">
                            {{ t('labels.no_data_hint') }}
                        </p>
                    </div>
                </template>
            </DataTable>
        </div>
    </div>
</template>

<style scoped>
h1 {
    font-size: 1.875rem;
    margin-bottom: 1rem;
}

:deep(.p-column-filter) {
    width: 100% !important;
    box-sizing: border-box;
}

.card.stacked {
    container-type: inline-size;
}

/* A wide table would scroll sideways below about 1040px */
@container (max-width: 1039px) {
    .stacked :deep(.p-datatable-table),
    .stacked :deep(.p-datatable-thead),
    .stacked :deep(.p-datatable-tbody) {
        display: block;
    }

    .stacked :deep(.p-datatable-thead > tr),
    .stacked :deep(.p-datatable-tbody > tr) {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
    }

    /* Column widths are inline styles */
    .stacked :deep(th),
    .stacked :deep(td) {
        border: 0;
        /* beats a list that forbids wrapping */
        white-space: normal !important;
        width: auto !important;
        min-width: 0 !important;
        max-width: none !important;
    }

    .stacked :deep(.p-datatable-tbody > tr) {
        border-bottom: 1px solid var(--p-datatable-body-cell-border-color);
        padding: 0.5rem 0;
    }

    /* equal shares keep each filter under its sort header */
    .stacked :deep(.p-datatable-thead th) {
        flex: 1 1 0;
    }

    .stacked :deep(td.col-title) {
        order: -1;
        width: 100% !important;
    }

    .stacked :deep(td.col-actions) {
        order: 1;
        width: 100% !important;
    }

    /* The head keeps only what sorts or filters */
    .stacked :deep(.p-datatable-thead > tr:first-child > th:not(.p-datatable-sortable-column)),
    .stacked :deep(.p-datatable-thead > tr:nth-child(2) > th:not(:has(input))) {
        display: none;
    }
}
</style>
