<script setup lang="ts">
import type { Cup } from '@/features/cup/model/cup'
import type { CupScoreList } from '@/features/event/model/cup_score_list'
import type { PersonResult } from '@/features/event/model/person_result'
import type { ResultListIdPersonResults } from '@/features/event/model/result_list_id_person_results'
import type { Organisation } from '@/features/organisation/model/organisation'
import type { Person } from '@/features/person/model/person'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import moment from 'moment'
import Button from 'openvue/button'
import Column from 'openvue/column'
import DataTable from 'openvue/datatable'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { cupService } from '@/features/cup/services/cup.service'
import { usePersonHighlight } from '@/features/event/composables/usePersonHighlight'
import { EventService } from '@/features/event/services/event.service'
import { organisationService } from '@/features/organisation/services/organisation.service'
import { personService } from '@/features/person/services/person.service'

const props = defineProps<{ data: ResultListIdPersonResults, eventId: number }>()

const { t } = useI18n()

const cupQuery = useQuery({
    queryKey: ['cups'],
    queryFn: () => cupService.getAllUnpaged(t),
})

const cups = computed((): Cup[] => {
    const allCupIds = props.data?.cupScoreLists
        ? props.data.cupScoreLists.map(x => x.cupId)
        : []
    const cupIds = new Set(allCupIds)
    return cupQuery.data?.value && Array.isArray(cupQuery.data?.value)
        ? cupQuery.data.value.filter((x) => {
                return cupIds.has(x.id)
            })
        : []
})

const queryClient = useQueryClient()
const authStore = useAuthStore()
const { isHighlighted } = usePersonHighlight()

function rowClass(data: PersonResult): string {
    const highlightMode = isHighlighted(data.personId)
    if (highlightMode === 'bright') {
        return 'highlight-bright'
    }
    if (highlightMode === 'light') {
        return 'highlight-light'
    }
    return ''
}

function parseDurationMoment(durationString: string): moment.Duration {
    return moment.duration(durationString)
}

function parseDateMoment(dateString: string): moment.Moment {
    return moment(dateString)
}

function formatTime(time: string): string {
    return moment.utc(parseDurationMoment(time).asMilliseconds()).format('H:mm:ss')
}

function formatBirthYear(date: string | Date): string {
    if (typeof date === 'string')
        return parseDateMoment(date).format('YY')
    else return moment(date).format('YY')
}

const personQuery = useQuery({
    queryKey: ['persons'],
    queryFn: () => personService.getAllUnpaged(t),
})

const organisationQuery = useQuery({
    queryKey: ['organisations'],
    queryFn: () => organisationService.getAllUnpaged(t),
})

function resultColumn(data: PersonResult): string {
    if (data.resultStatus === 'OK' || data.resultStatus === 'NotCompeting') {
        return data.runTime
            ? formatTime(data.runTime)
            : ''
    }
    return t(`result_state.${data.resultStatus}`)
}

function personNameColumn(data: PersonResult): string {
    const person = findPerson(data.personId)
    const name = person
        ? `${person.givenName} ${person.familyName}`
        : ''
    if (data.resultStatus === 'NotCompeting')
        return `${name} (${t('result_state.NotCompetingShort')})`
    return name
}

function cupScore(cup: Cup, data: PersonResult, cupScoreLists: CupScoreList[] | undefined): string {
    const cupScoreList = cupScoreLists?.filter(x => x.cupId === cup.id).pop()
    const cupScore = cupScoreList?.cupScores.filter(x => x.personId === data.personId).pop()
    return cupScore
        ? cupScore.score.toLocaleString()
        : ''
}

function birthYearColumn(data: any): string {
    const person = findPerson(data.personId)
    if (person) {
        return person.birthDate
            ? formatBirthYear(person.birthDate)
            : ''
    }

    return ''
}

function findPerson(personId: number): Person | undefined {
    if (personId && personQuery.data?.value && Array.isArray(personQuery.data.value))
        return personQuery.data.value.find(p => p?.id === personId)

    return undefined
}

function findOrganisation(organisationId: number): Organisation | undefined {
    if (organisationId && organisationQuery.data.value && Array.isArray(organisationQuery.data.value))
        return organisationQuery.data.value.find(o => o?.id === organisationId)

    return undefined
}

function organisationNameColumn(data: PersonResult): string {
    const organisation = findOrganisation(data.organisationId)
    if (organisation)
        return organisation.name

    return ''
}

function certificate(resultListId: number, classResultShortName: string, data: PersonResult) {
    EventService.certificate(resultListId, classResultShortName, data.personId, t).then(() => {
        queryClient.invalidateQueries({
            queryKey: ['eventCertificateStats', props.eventId, authStore.isAdmin],
        })
    })
}
</script>

<template>
    <DataTable
        :value="props.data.personResults"
        :row-class="rowClass"
        striped-rows
        class="result-table @container mt-3"
        responsive-layout="scroll"
    >
        <Column field="position" :header="t('labels.position')" class="font-semibold">
            <template #body="slotProps">
                <div :id="`person-result-${slotProps.data.personId}`" class="font-medium">
                    {{ slotProps.data.resultStatus === 'OK' ? slotProps.data.position : '' }}
                </div>
            </template>
        </Column>
        <Column :header="t('labels.name')">
            <template #body="slotProps">
                {{ personNameColumn(slotProps.data) }}
                <div class="@3xl:hidden text-xs text-adaptive-secondary">
                    {{ [organisationNameColumn(slotProps.data), birthYearColumn(slotProps.data)].filter(Boolean).join(' · ') }}
                </div>
            </template>
        </Column>
        <Column :header="t('labels.birth_year')" header-class="@max-3xl:hidden" body-class="@max-3xl:hidden">
            <template #body="slotProps">
                {{ birthYearColumn(slotProps.data) }}
            </template>
        </Column>
        <Column :header="t('labels.organisation')" header-class="@max-3xl:hidden" body-class="@max-3xl:hidden">
            <template #body="slotProps">
                {{ organisationNameColumn(slotProps.data) }}
            </template>
        </Column>
        <Column :header="t('labels.time')">
            <template #body="slotProps">
                {{ resultColumn(slotProps.data) }}
            </template>
        </Column>
        <div v-if="props.data.cupScoreEnabled">
            <Column v-for="cup in cups" :key="cup.id" :header="cup.type?.id">
                <template #body="slotProps">
                    {{ cupScore(cup, slotProps.data, props.data.cupScoreLists) }}
                </template>
            </Column>
        </div>
        <Column>
            <template #body="slotProps">
                <Button
                    v-if="props.data.certificateEnabled && slotProps.data.resultStatus === 'OK'"
                    v-tooltip="t('labels.download')"
                    :aria-label="t('labels.download')"
                    icon="pi pi-print"
                    outlined
                    raised
                    rounded
                    @click="
                        certificate(
                            props.data.resultListId,
                            props.data.classResultShortName,
                            slotProps.data,
                        )
                    "
                />
            </template>
        </Column>
    </DataTable>
</template>

<style scoped>
.result-table :deep(.p-datatable-table-container) {
    overflow-x: auto;
}

/* shrink-wrap the table on wide containers, fill the narrow ones */
.result-table :deep(.p-datatable-table) {
    width: auto;
}

/* 48rem matches the @3xl variants above: the table follows its container, not the viewport */
@container (max-width: 48rem) {
    .result-table :deep(.p-datatable-table) {
        width: 100%;
    }

    .result-table :deep(th),
    .result-table :deep(td) {
        padding-inline: 0.375rem;
    }
}
</style>
