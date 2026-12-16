<script setup lang="ts">
import type { Ref } from 'vue'
import type { AggregatedPersonScores } from '@/features/cup/model/aggregated_person_scores'
import type { EventRacesCupScore } from '@/features/cup/model/event_races_cup_score'
import type { OrganisationScore } from '@/features/cup/model/organisation_score'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import Button from 'openvue/button'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/store/auth.store'
import FogCupResults from '@/features/cup/pages/FogCupResults.vue'
import KjPokalResults from '@/features/cup/pages/KjPokalResults.vue'
import KristallCupResults from '@/features/cup/pages/KristallCupResults.vue'
import NorCupResults from '@/features/cup/pages/NorCupResults.vue'
import { CupService } from '@/features/cup/services/cup.service'

const props = defineProps<{ id: string }>()

const { t } = useI18n()

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const cupResultsQuery = useQuery({
    queryKey: ['cupResults', props.id],
    queryFn: () => CupService.getResultsById(props.id, t),
})

function navigateToList() {
    router.replace({
        name: 'cup-list',
        params: { locale: route.params.locale as string },
    })
}

const queryClient = useQueryClient()

function invalidateCupPointsQuery() {
    queryClient.invalidateQueries({
        queryKey: ['cupResults', props.id],
    })
}
function calculate() {
    CupService.calculate(props.id, t)
    invalidateCupPointsQuery()
}

const cupData = computed(() => {
    return cupResultsQuery.data.value
})

const eventRacesCupScores: Ref<EventRacesCupScore[]> = computed(
    () => cupData.value?.eventRacesCupScores ?? [],
)
const overallOrganisationScores: Ref<OrganisationScore[]> = computed(
    () => cupData.value?.overallOrganisationScores ?? [],
)
const aggregatedPersonScores: Ref<AggregatedPersonScores[]> = computed(
    () => cupData.value?.aggregatedPersonScores ?? [],
)
</script>

<template>
    <div class="mb-3">
        <Button
            v-tooltip="t('labels.back')"
            icon="pi pi-arrow-left"
            class="ml-2"
            :aria-label="t('labels.back')"
            severity="secondary"
            type="reset"
            outlined
            raised
            rounded
            @click="navigateToList"
        />
        <Button
            v-if="authStore.isAdmin"
            v-tooltip="t('labels.calculate')"
            icon="pi pi-calculator"
            class="ml-5"
            :aria-label="t('labels.calculate')"
            outlined
            raised
            rounded
            @click="calculate()"
        />
    </div>
    <span v-if="cupResultsQuery.status.value === 'pending'">{{ t('messages.loading') }}</span>
    <div v-else-if="cupData" class="cup-results card min-w-0 sm:ml-3">
        <KristallCupResults
            v-if="cupData.type?.id === 'KRISTALL'"
            :cup-name="cupData.name"
            :overall-scores="overallOrganisationScores"
            :event-races-cup-scores="eventRacesCupScores"
        />
        <FogCupResults
            v-if="cupData.type?.id === 'NEBEL'"
            :cup-name="cupData.name"
            :overall-scores="overallOrganisationScores"
            :event-races-cup-score="eventRacesCupScores"
            :persons="cupData.persons"
        />
        <KjPokalResults
            v-if="cupData.type?.id === 'KJ'"
            :cup-name="cupData.name"
            :overall-scores="overallOrganisationScores"
            :event-races-cup-scores="eventRacesCupScores"
            :persons="cupData.persons"
            :cup-statistics="cupData.cupStatistics"
        />
        <NorCupResults
            v-if="cupData.type?.id === 'NOR'"
            :cup-name="cupData.name"
            :overall-scores="overallOrganisationScores"
            :event-races-cup-scores="eventRacesCupScores"
            :aggregated-person-scores="aggregatedPersonScores"
            :persons="cupData.persons"
            :cup-statistics="cupData.cupStatistics"
        />
    </div>
</template>

<style scoped>
/* Phones: give the point tables the width */
@media (max-width: 639px) {
    .cup-results :deep(> div) {
        padding-inline: 0 !important;
    }

    .cup-results :deep(th),
    .cup-results :deep(td) {
        /* PrimeFlex utilities are !important */
        padding-inline: 0.25rem !important;
        width: auto;
        letter-spacing: normal;
    }

    /* WCAG 2.2 target size */
    .cup-results :deep(td button) {
        min-width: 1.5rem;
        min-height: 1.5rem;
    }

    .cup-results :deep(table img) {
        width: 1.75rem;
        height: 1.75rem;
    }

    .cup-results :deep(td span.whitespace-nowrap),
    .cup-results :deep(td.whitespace-nowrap) {
        white-space: normal;
    }

    .cup-results :deep(col) {
        width: auto !important;
    }

    /* Kristall: a narrow fixed club column leaves room to scroll the points */
    .cup-results :deep(.sticky) {
        min-width: 0;
    }

    .cup-results :deep(.sticky > div.flex) {
        width: 9rem;
    }

    .cup-results :deep(.sticky > div.flex > span:last-child) {
        min-width: 0;
        overflow-wrap: anywhere;
    }
}
</style>
