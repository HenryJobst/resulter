<script lang="ts" setup>
import type { TreeNode } from 'openvue/treenode'
import type { Ref } from 'vue'
import type { Locale } from 'vue-i18n'
import type { ClassResult } from '@/features/event/model/class_result'
import type { CupScoreList } from '@/features/event/model/cup_score_list'
import type { PersonResult } from '@/features/event/model/person_result'
import type { ResultList } from '@/features/event/model/result_list'
import type { ResultListIdPersonResults } from '@/features/event/model/result_list_id_person_results'
import { useQueries, useQuery, useQueryClient } from '@tanstack/vue-query'
import moment from 'moment/min/moment-with-locales'
import Button from 'openvue/button'
import InputText from 'openvue/inputtext'
import Message from 'openvue/message'
import Panel from 'openvue/panel'
import Tree from 'openvue/tree'
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { courseService } from '@/features/course/services/course.service'
import { usePersonHighlight } from '@/features/event/composables/usePersonHighlight'
import { EventService, eventService } from '@/features/event/services/event.service'
import EventCertificateStatsTable from '@/features/event/widgets/EventCertificateStatsTable.vue'
import EventResultTable from '@/features/event/widgets/EventResultTable.vue'
import { organisationService } from '@/features/organisation/services/organisation.service'
import { personService } from '@/features/person/services/person.service'
import { raceService } from '@/features/race/services/race.service'

const props = defineProps<{ id: string }>()

const { t, locale } = useI18n()

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const { highlightPerson } = usePersonHighlight()

// State für Tree-Expansion (ClassResults)
const expandedKeys = ref<Record<string, boolean>>({})

// State für Panel-Expansion (ResultLists)
const expandedPanels = ref<Record<number, boolean>>({})

// Query-Parameter für Deep-Linking
const deepLinkParams = computed(() => ({
    resultListId: route.query.resultListId
        ? Number(route.query.resultListId)
        : undefined,
    classShortName: route.query.classShortName as string | undefined,
    personId: route.query.personId
        ? Number(route.query.personId)
        : undefined,
}))

const eventResultsQuery = useQuery({
    queryKey: ['eventResults', props.id],
    queryFn: () => EventService.getResultsById(props.id, t),
})

const eventId = computed(() => {
    const resultLists = eventResultsQuery.data.value?.resultLists
    return Array.isArray(resultLists) && resultLists.length > 0
        ? resultLists[0]!.eventId
        : undefined
})

const enabled = computed(() => {
    const resultLists = eventResultsQuery.data.value?.resultLists
    return !!(resultLists && resultLists[0]?.eventId)
})

const eventQuery = useQuery({
    queryKey: ['events', eventId.value],
    queryFn: () => {
        return eventService.getById(eventId.value!, t)
    },
    enabled,
})

const event = computed(() => {
    return eventQuery.data.value
})

const eventCertificateStatsQuery = useQuery({
    queryKey: ['eventCertificateStats', eventId.value, authStore.isAdmin],
    queryFn: () => EventService.getCertificateStats(eventId.value, t),
    enabled: authStore.isAdmin && !!eventId.value,
    retry: false,
})

const courseQuery = useQuery({
    queryKey: ['courses'],
    queryFn: () => courseService.getAllUnpaged(t),
})

const raceQuery = useQuery({
    queryKey: ['races'],
    queryFn: () => raceService.getAllUnpaged(t),
})

const cupPointsQueries = useQueries({
    queries: computed(() => {
        return (
            eventResultsQuery.data.value?.resultLists?.map(resultList => ({
                queryKey: ['cupScoreLists', resultList.id],
                queryFn: () => EventService.getCupScores(resultList.id, t),
                enabled: !!resultList, // Nur aktivieren, wenn `resultList` vorhanden ist
            })) || []
        )
    }),
})

const cupPointsData = computed(() => cupPointsQueries.value.map(query => query.data))
const cupPointsLoading = computed(() => cupPointsQueries.value.some(query => query.isLoading))

const queryClient = useQueryClient()

function invalidateCupPointsQuery(resultListId: number) {
    queryClient.invalidateQueries({
        queryKey: ['cupScoreLists', resultListId],
    })
}

function formatCreateTime(date: Date | string, locale: Ref<Locale>) {
    return computed(() => {
        moment.locale(locale.value)
        return moment(date).format('L')
    })
}

// a result list can be empty, so there may be no person to take the number from
function raceNumberOf(resultList: ResultList): number {
    return resultList.classResults.flatMap(c => c.personResults)[0]?.raceNumber ?? 0
}

const hasMultipleRaces = computed(() => {
    const resultLists = eventResultsQuery.data.value?.resultLists ?? []
    const nonZeroRaceIds = new Set<number>()
    for (const rl of resultLists) {
        if (raceNumberOf(rl) !== 0) {
            nonZeroRaceIds.add(rl.raceId)
        }
    }
    return nonZeroRaceIds.size > 1
})

function getResultListLabel(resultList: ResultList) {
    if (!raceQuery.data?.value || !Array.isArray(raceQuery.data.value)) {
        return ''
    }

    let name = raceQuery.data.value.find(r => r.id === resultList.raceId)?.name
    const raceNumber = raceNumberOf(resultList)
    if (raceNumber !== 0) {
        const nameAddition = t('labels.race_number', {
            raceNumber: raceNumber.toString(),
        })
        name = name
            ? `${name} - ${nameAddition}`
            : nameAddition
    }
    else if (!name) {
        name = hasMultipleRaces.value
            ? t('labels.overall')
            : t('labels.championship_ranking')
    }
    return `${(name
        ? `${name}, `
        : '') + t('labels.created')} ${formatCreateTime(resultList.createTime, locale).value}`
}

function createResultListTreeNodes(
    resultLists: ResultList[] | undefined,
    cupScoreLists: (CupScoreList[] | null | undefined)[],
): TreeNode[] {
    if (!resultLists)
        return []

    const treeNodes: TreeNode[] = []
    for (let i = 0; i < resultLists.length; i++) {
        const resultList = resultLists[i]
        if (!resultList)
            continue
        const certificateEnabled = resultList.isCertificateAvailable
        const cupScoreEnabled = resultList.isCupScoreAvailable
        const resultListCupScoreLists = cupScoreLists ? cupScoreLists[i] : undefined
        const resultListCompleteCupScoreLists = resultListCupScoreLists
            ? resultListCupScoreLists.filter(x => x.status === 'COMPLETE')
            : undefined

        const raceNumber = raceNumberOf(resultList)

        treeNodes.push({
            key: resultList.id.toString(),
            label: getResultListLabel(resultList),
            data: {
                cupScoreEnabled,
                raceNumber,
            },
            children: [
                {
                    key: `${resultList.id.toString()}-table`,
                    data: createClassResultTreeNodes(
                        resultList.id,
                        resultList.classResults,
                        certificateEnabled,
                        cupScoreEnabled,
                        resultListCompleteCupScoreLists,
                    ),
                    type: 'tree',
                    leaf: false,
                },
            ],
        })
    }
    return treeNodes
}

function getClassResultLabel(a: ClassResult) {
    let courseData = ''
    if (a.courseId != null) {
        const controls = courseControlsColumn(a)
        courseData = ` - ${courseLengthColumn(a)} ${t('labels.length_abbreviation')} - ${courseClimbColumn(a)} ${t('labels.climb_abbreviation')}`
        if (controls !== '') {
            courseData += ` - ${controls} ${t('labels.control_abbreviation')}`
        }
    }
    return `${a.name} (${a.personResults.length})${courseData}`
}

function getPersonResults(
    resultListId: number,
    classResult: ClassResult,
    certificateEnabled: boolean | undefined,
    cupScoreEnabled: boolean | undefined,
    cupScoreLists: CupScoreList[] | undefined,
): ResultListIdPersonResults {
    return {
        resultListId,
        classResultShortName: classResult.shortName,
        personResults: classResult.personResults,
        certificateEnabled,
        cupScoreEnabled,
        cupScoreLists,
    }
}

function filterCupScoresByClassResult(
    cupScoreLists: CupScoreList[] | undefined,
    targetClassResultShortName: string,
): CupScoreList[] | undefined {
    if (!cupScoreLists) {
        return undefined
    }
    return cupScoreLists
        .map((cupScoreList) => {
            const filteredCupScores = cupScoreList.cupScores.filter((cupScore) => {
                return cupScore.classShortName === targetClassResultShortName
            })
            return {
                ...cupScoreList,
                cupScores: filteredCupScores,
            }
        })
        .filter(cupScoreList => cupScoreList.cupScores.length > 0) // Entferne Einträge ohne passende CupScores
}

function createClassResultTreeNodes(
    resultListId: number,
    classResults: ClassResult[] | undefined,
    certificateEnabled: boolean | undefined,
    cupScoreEnabled: boolean | undefined,
    cupScoreLists: CupScoreList[] | undefined,
    matches?: (result: PersonResult) => boolean,
): TreeNode[] {
    if (!classResults)
        return []

    const shown = matches
        ? classResults.filter(c => c.personResults.some(matches))
        : classResults

    return shown.map(
        (classResult): TreeNode => ({
            key: `${resultListId}-${classResult.shortName}-key`,
            label: getClassResultLabel(classResult),
            children: [
                {
                    key: `${resultListId}-${classResult.shortName}-table`,
                    data: getPersonResults(
                        resultListId,
                        matches
                            ? {
                                    ...classResult,
                                    personResults: classResult.personResults.filter(matches),
                                }
                            : classResult,
                        certificateEnabled,
                        cupScoreEnabled,
                        filterCupScoresByClassResult(cupScoreLists, classResult.shortName),
                    ),
                    type: 'dataTable',
                    leaf: true,
                },
            ],
        }),
    )
}

const treeNodes = computed(() => {
    if (eventResultsQuery.isFetched && !cupPointsLoading.value) {
        return createResultListTreeNodes(
            eventResultsQuery.data.value?.resultLists,
            cupPointsData.value,
        )
    }

    return undefined
})

// Computed property für ResultLists mit CupScores
const resultListsWithData = computed(() => {
    if (!eventResultsQuery.isFetched || cupPointsLoading.value) {
        return []
    }

    const resultLists = eventResultsQuery.data.value?.resultLists || []
    return resultLists.map((resultList, index) => {
        const cupScoreList = cupPointsData.value[index]
        const completeCupScoreLists = cupScoreList
            ? cupScoreList.filter(x => x.status === 'COMPLETE')
            : undefined

        const raceNumber = raceNumberOf(resultList)

        return {
            resultList,
            cupScoreList: completeCupScoreLists,
            raceNumber,
            label: getResultListLabel(resultList),
        }
    })
})

// Auto-expand wenn nur eine ResultList
// Note: PrimeVue Panel collapsed property: true = collapsed, false = expanded
watch(
    resultListsWithData,
    (lists) => {
        if (lists.length === 1) {
            expandedPanels.value = { [lists[0].resultList.id]: false }
        }
    },
    { immediate: true },
)

// same query keys as the result table, so names are loaded once
const personQuery = useQuery({
    queryKey: ['persons'],
    queryFn: () => personService.getAllUnpaged(t),
})
const organisationQuery = useQuery({
    queryKey: ['organisations'],
    queryFn: () => organisationService.getAllUnpaged(t),
})

const search = ref(String(route.query.q ?? ''))
watch(() => route.query.q, q => search.value = String(q ?? ''))
watch(search, (q) => {
    if (q !== String(route.query.q ?? '')) {
        router.replace({
            query: { ...route.query, q: q || undefined },
        })
    }
})

// lower case without diacritics, so "muller" finds "Müller"
function normalize(text: string): string {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

const searchTerm = computed(() => normalize(search.value).trim())
const isSearching = computed(() => searchTerm.value.length >= 2)
const namesFailed = computed(() => personQuery.isError.value || organisationQuery.isError.value)

const matches = computed(() => {
    const persons = personQuery.data.value
    const organisations = organisationQuery.data.value
    if (!isSearching.value || !persons || !organisations)
        return undefined

    const personNames = new Map(persons.map(p => [p.id, `${p.givenName} ${p.familyName}`]))
    const clubNames = new Map(organisations.map(o => [o.id, o.name]))
    const words = searchTerm.value.split(/\s+/)

    return (result: PersonResult) => {
        const text = normalize(`${personNames.get(result.personId) ?? ''} ${clubNames.get(result.organisationId) ?? ''}`)
        return words.every(word => text.includes(word))
    }
})

const shownLists = computed(() => {
    const isHit = matches.value
    return isHit
        ? resultListsWithData.value.filter(item => item.resultList.classResults?.some(c => c.personResults.some(isHit)))
        : resultListsWithData.value
})

const hitKeys = computed(() => {
    const isHit = matches.value
    if (!isHit)
        return []
    return shownLists.value.flatMap(({ resultList }) => resultList.classResults!
        .filter(c => c.personResults.some(isHit))
        .flatMap(c => [`${resultList.id}-${c.shortName}-key`, `${resultList.id}-${c.shortName}-table`]))
})

// the search has its own expansion state: clearing it brings back what was open before
const searchExpandedKeys = ref<Record<string, boolean>>({})
const searchPanels = ref<Record<number, boolean>>({})
watch(() => hitKeys.value.join(), () => {
    searchExpandedKeys.value = Object.fromEntries(hitKeys.value.map(key => [key, true]))
    searchPanels.value = Object.fromEntries(shownLists.value.map(item => [item.resultList.id, false]))
}, { immediate: true })

const treeKeys = computed({
    get: () => matches.value ? searchExpandedKeys.value : expandedKeys.value,
    set: (keys) => {
        if (matches.value)
            searchExpandedKeys.value = keys
        else
            expandedKeys.value = keys
    },
})
const collapsedPanels = computed(() => matches.value ? searchPanels.value : expandedPanels.value)

// the tree itself only reacts to its small arrow
function toggleClass(key: string) {
    treeKeys.value = { ...treeKeys.value, [key]: !treeKeys.value[key] }
}

function reloadNames() {
    personQuery.refetch()
    organisationQuery.refetch()
}

/**
 * Reaktive Map für ausstehende Nodes
 * key: Node-Key, value: Array von resolve-Funktionen
 */
const pendingNodes = ref<Record<string, (() => void)[]>>({})

const TIMEOUT_HIGHLIGHT_PERSON = 5000

/**
 * Scroll zur Person und Highlight (mit Retry)
 */
async function scrollToPerson(personId: number) {
    await nextTick()

    const elementId = `person-result-${personId}`
    const maxRetries = 10
    const retryDelay = 200

    // Versuche mehrfach, das Element zu finden (warten auf PrimeVue DataTable Rendering)
    for (let i = 0; i < maxRetries; i++) {
        const element = document.getElementById(elementId)

        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })

            // Extrahiere personId aus elementId (format: "person-result-{personId}")
            const personId = Number.parseInt(elementId.replace('person-result-', ''))

            if (personId) {
                // Nutze Composable für reaktives Highlighting
                highlightPerson(personId, TIMEOUT_HIGHLIGHT_PERSON)
            }
            return
        }

        await new Promise(r => setTimeout(r, retryDelay))
    }
}

/**
 * Rekursiv Node anhand Key finden
 */
function findNodeByKey(nodes: any[] | undefined, key: string): any | null {
    if (!nodes || nodes.length === 0) {
        return null
    }
    for (const node of nodes) {
        if (node.key === key)
            return node

        // Suche in children
        if (node.children) {
            const found = findNodeByKey(node.children, key)
            if (found)
                return found
        }

        // Suche auch in data (für nested Tree-Struktur)
        if (node.data && Array.isArray(node.data)) {
            const found = findNodeByKey(node.data, key)
            if (found)
                return found
        }
    }
    return null
}

/**
 * Node-Expansion Callback für PrimeVue Tree
 * @param event Node-Event von PrimeVue Tree
 */
function onNodeExpand(event: any) {
    // Guard: Manchmal ist event.node undefined (z.B. bei bestimmten Node-Typen)
    if (!event?.node?.key) {
        return
    }

    const key = event.node.key

    if (pendingNodes.value[key]) {
        pendingNodes.value[key].forEach(resolve => resolve())
        delete pendingNodes.value[key]
    }
}

/**
 * Wartet auf Node (event-basiert)
 */
function waitForNode(key: string): Promise<void> {
    return new Promise((resolve) => {
        if (treeNodes.value && findNodeByKey(treeNodes.value, key)) {
            resolve()
            return
        }

        if (!pendingNodes.value[key])
            pendingNodes.value[key] = []
        pendingNodes.value[key].push(resolve)
    })
}

/**
 * Prüft, ob Root Node existiert
 */
function _hasRootNode(resultListId: number): boolean {
    return !!findNodeByKey(treeNodes.value, resultListId.toString())
}

/**
 * Sequenzielles Expandieren aller Tree-Ebenen
 */
async function expandTreeToClass(resultListId: number, classShortName: string) {
    // Öffne Panel für ResultList (collapsed: false = expanded)
    expandedPanels.value = { ...expandedPanels.value, [resultListId]: false }
    await nextTick()

    // Expandiere Tree für ClassResults
    const path = [
        `${resultListId}-${classShortName}-key`,
        `${resultListId}-${classShortName}-table`,
    ]

    for (const key of path) {
        await waitForNode(key)

        expandedKeys.value = { ...expandedKeys.value, [key]: true }
        await nextTick()
    }
}

/**
 * Deep-Link Handler
 */
async function handleDeepLink() {
    const { resultListId, classShortName, personId } = deepLinkParams.value
    if (!resultListId || !classShortName)
        return

    await expandTreeToClass(resultListId, classShortName)

    if (personId) {
        await scrollToPerson(personId)
    }
}

/**
 * Watcher für ResultLists (Deep-Linking)
 */
const stopDeepLinkWatch: (() => void) | undefined = watch(
    resultListsWithData,
    (lists) => {
        const resultListId = deepLinkParams.value.resultListId
        if (!resultListId)
            return

        // Prüfe, ob die ResultList existiert
        const exists = lists.some(item => item.resultList.id === resultListId)
        if (!exists)
            return

        handleDeepLink()
        stopDeepLinkWatch?.()
    },
    { deep: true, immediate: true, flush: 'post' },
)

function findCourse(slotProps: any) {
    if (slotProps.courseId && courseQuery.data?.value && Array.isArray(courseQuery.data.value)) {
        return courseQuery.data.value.find(c => c.id === slotProps.courseId)
    }

    return null
}

function courseLengthColumn(slotProps: any): string {
    const course = findCourse(slotProps)
    if (course)
        return (course.length / 1000.0).toFixed(1)

    return ''
}

function courseClimbColumn(slotProps: any): string {
    const course = findCourse(slotProps)
    if (course && course.climb != null)
        return course.climb.toFixed(0)

    return ''
}

function courseControlsColumn(slotProps: any): string {
    const course = findCourse(slotProps)
    if (course && course.controls) {
        return course.controls.toFixed(0)
    }

    return ''
}

function calculate(result_list_id: number) {
    EventService.calculate(result_list_id, t)
    invalidateCupPointsQuery(result_list_id)
}

function navigateToList() {
    router.replace({
        name: 'event-list',
        params: { locale: route.params.locale as string },
    })
}

function navigateToSplitTimeAnalysis(resultListId: number) {
    // Find the result list to generate label
    const resultLists = eventResultsQuery.data.value?.resultLists || []
    const sortedLists = [...resultLists].sort((a, b) => {
        const dateA = new Date(a.createTime).getTime()
        const dateB = new Date(b.createTime).getTime()
        return dateA - dateB
    })
    const resultListIndex = sortedLists.findIndex(list => list.id === resultListId)
    const resultListLabel = sortedLists.length > 1
        ? `${t('labels.result_list')} #${resultListIndex + 1}`
        : t('labels.result_list')

    router.push({
        name: 'split-time-analysis',
        params: {
            locale: route.params.locale as string,
            resultListId: resultListId.toString(),
        },
        query: {
            eventName: eventQuery.data.value?.name || '',
            resultListLabel,
        },
    })
}

function navigateToSplitTimeTableAnalysis(resultListId: number) {
    // Find the result list to generate label
    const resultLists = eventResultsQuery.data.value?.resultLists || []
    const sortedLists = [...resultLists].sort((a, b) => {
        const dateA = new Date(a.createTime).getTime()
        const dateB = new Date(b.createTime).getTime()
        return dateA - dateB
    })
    const resultListIndex = sortedLists.findIndex(list => list.id === resultListId)
    const resultListLabel = sortedLists.length > 1
        ? `${t('labels.result_list')} #${resultListIndex + 1}`
        : t('labels.result_list')

    router.push({
        name: 'split-time-table-analysis',
        params: { locale: route.params.locale as string },
        query: {
            resultListId: resultListId.toString(),
            eventName: eventQuery.data.value?.name || '',
            resultListLabel,
        },
    })
}

function navigateToMentalResilienceAnalysis(resultListId: number) {
    // Find the result list to generate label
    const resultLists = eventResultsQuery.data.value?.resultLists || []
    const sortedLists = [...resultLists].sort((a, b) => {
        const dateA = new Date(a.createTime).getTime()
        const dateB = new Date(b.createTime).getTime()
        return dateA - dateB
    })
    const resultListIndex = sortedLists.findIndex(list => list.id === resultListId)
    const resultListLabel = sortedLists.length > 1
        ? `${t('labels.result_list')} #${resultListIndex + 1}`
        : t('labels.result_list')

    router.push({
        name: 'mental-resilience-analysis',
        params: { locale: route.params.locale as string },
        query: {
            scope: 'event',
            resultListId: resultListId.toString(),
            eventName: eventQuery.data.value?.name || '',
            resultListLabel,
        },
    })
}

function navigateToAnomalyDetectionAnalysis(resultListId: number) {
    // Find the result list to generate label
    const resultLists = eventResultsQuery.data.value?.resultLists || []
    const sortedLists = [...resultLists].sort((a, b) => {
        const dateA = new Date(a.createTime).getTime()
        const dateB = new Date(b.createTime).getTime()
        return dateA - dateB
    })
    const resultListIndex = sortedLists.findIndex(list => list.id === resultListId)
    const resultListLabel = sortedLists.length > 1
        ? `${t('labels.result_list')} #${resultListIndex + 1}`
        : t('labels.result_list')

    router.push({
        name: 'cheat-detection-analysis',
        params: { locale: route.params.locale as string },
        query: {
            scope: 'event',
            resultListId: resultListId.toString(),
            eventName: eventQuery.data.value?.name || '',
            resultListLabel,
        },
    })
}

function navigateToHangingDetectionAnalysis(resultListId: number) {
    // Find the result list to generate label
    const resultLists = eventResultsQuery.data.value?.resultLists || []
    const sortedLists = [...resultLists].sort((a, b) => {
        const dateA = new Date(a.createTime).getTime()
        const dateB = new Date(b.createTime).getTime()
        return dateA - dateB
    })
    const resultListIndex = sortedLists.findIndex(list => list.id === resultListId)
    const resultListLabel = sortedLists.length > 1
        ? `${t('labels.result_list')} #${resultListIndex + 1}`
        : t('labels.result_list')

    router.push({
        name: 'hanging-detection-analysis',
        params: { locale: route.params.locale as string },
        query: {
            scope: 'event',
            resultListId: resultListId.toString(),
            eventName: eventQuery.data.value?.name || '',
            resultListLabel,
        },
    })
}
</script>

<template>
    <div class="event-results sm:p-4">
        <div class="mb-4">
            <div class="flex items-center">
                <Button
                    v-tooltip="t('labels.back')"
                    icon="pi pi-arrow-left"
                    :aria-label="t('labels.back')"
                    severity="secondary"
                    text
                    @click="navigateToList"
                />
                <h1 class="text-2xl sm:text-3xl font-bold ml-2 min-w-0 break-words">
                    {{ event?.name ? `${event.name} - ` : '' }}{{ t('labels.results', 2) }}
                </h1>
            </div>
        </div>

        <span v-if="eventResultsQuery.status.value === 'pending'">{{ t('messages.loading') }}</span>
        <Message v-else-if="eventResultsQuery.isError.value && !eventResultsQuery.data.value" severity="error" :closable="false">
            <div class="flex flex-wrap items-center gap-3">
                <span>{{ t('messages.results_load_failed') }}</span>
                <Button :label="t('labels.reload')" icon="pi pi-refresh" severity="secondary" outlined @click="eventResultsQuery.refetch()" />
            </div>
        </Message>
        <p v-else-if="!eventId">
            {{ t('messages.no_results') }}
        </p>
        <div v-else class="card flex justify-content-start">
            <div class="flex flex-col grow w-full">
                <div class="flex flex-wrap items-center gap-2 mt-4">
                    <InputText
                        v-model="search"
                        type="text"
                        inputmode="search"
                        enterkeyhint="search"
                        class="grow min-w-0"
                        :placeholder="t('labels.search_name_or_club')"
                        :aria-label="t('labels.search_name_or_club')"
                    />
                    <Button
                        v-if="search"
                        icon="pi pi-times"
                        :aria-label="t('labels.clear_search')"
                        severity="secondary"
                        text
                        @click="search = ''"
                    />
                </div>
                <div aria-live="polite">
                    <Message v-if="isSearching && namesFailed" severity="error" :closable="false" class="mt-2">
                        <div class="flex flex-wrap items-center gap-3">
                            <span>{{ t('messages.names_load_failed') }}</span>
                            <Button :label="t('labels.reload')" icon="pi pi-refresh" severity="secondary" outlined @click="reloadNames" />
                        </div>
                    </Message>
                    <p v-else-if="isSearching && !matches" class="mt-2">
                        {{ t('messages.loading') }}
                    </p>
                    <p v-else-if="matches && !cupPointsLoading && shownLists.length === 0" class="mt-2">
                        {{ t('messages.no_search_hits', { query: search.trim() }) }}
                    </p>
                </div>

                <!-- ResultLists als Panels -->
                <div class="flex flex-col gap-4 mt-4">
                    <Panel
                        v-for="item in shownLists"
                        :key="item.resultList.id"
                        v-model:collapsed="collapsedPanels[item.resultList.id]"
                        toggleable
                        class="card-hover result-panel"
                    >
                        <template #header>
                            <div class="flex flex-row flex-wrap gap-2 justify-content-between w-full align-items-center sm:pr-4">
                                <div class="text-base font-semibold text-adaptive">
                                    {{ item.label }}
                                </div>
                                <div class="flex flex-wrap gap-1 sm:ml-4">
                                    <!-- Admin Action: Calculate -->
                                    <Button
                                        v-if="authStore.isAdmin && item.resultList.isCupScoreAvailable"
                                        v-tooltip.bottom="t('labels.calculate')"
                                        icon="pi pi-calculator"
                                        :aria-label="t('labels.calculate')"
                                        severity="success"
                                        outlined
                                        raised
                                        rounded
                                        @click="calculate(item.resultList.id)"
                                    />

                                    <!-- Analysis Actions -->
                                    <Button
                                        v-if="item.raceNumber !== 0"
                                        v-tooltip.bottom="t('labels.split_time_table')"
                                        icon="pi pi-table"
                                        :aria-label="t('labels.split_time_table')"
                                        severity="warning"
                                        outlined
                                        raised
                                        rounded
                                        @click="navigateToSplitTimeTableAnalysis(item.resultList.id)"
                                    />
                                    <Button
                                        v-if="item.raceNumber !== 0"
                                        v-tooltip.bottom="t('labels.split_time_analysis_ranking')"
                                        icon="pi pi-chart-bar"
                                        :aria-label="t('labels.split_time_analysis_ranking')"
                                        severity="warning"
                                        outlined
                                        raised
                                        rounded
                                        @click="navigateToSplitTimeAnalysis(item.resultList.id)"
                                    />
                                    <Button
                                        v-if="item.raceNumber !== 0"
                                        v-tooltip.bottom="t('labels.mental_resilience_analysis')"
                                        icon="pi pi-chart-line"
                                        :aria-label="t('labels.mental_resilience_analysis')"
                                        severity="warning"
                                        outlined
                                        raised
                                        rounded
                                        @click="navigateToMentalResilienceAnalysis(item.resultList.id)"
                                    />

                                    <!-- Admin Analysis Actions -->
                                    <Button
                                        v-if="authStore.isAdmin && item.raceNumber !== 0"
                                        v-tooltip.bottom="t('labels.anomaly_detection_analysis')"
                                        icon="pi pi-exclamation-triangle"
                                        :aria-label="t('labels.anomaly_detection_analysis')"
                                        severity="danger"
                                        outlined
                                        raised
                                        rounded
                                        @click="navigateToAnomalyDetectionAnalysis(item.resultList.id)"
                                    />
                                    <Button
                                        v-if="authStore.isAdmin && item.raceNumber !== 0"
                                        v-tooltip.bottom="t('labels.hanging_detection_analysis')"
                                        icon="pi pi-users"
                                        :aria-label="t('labels.hanging_detection_analysis')"
                                        severity="danger"
                                        outlined
                                        raised
                                        rounded
                                        @click="navigateToHangingDetectionAnalysis(item.resultList.id)"
                                    />
                                </div>
                            </div>
                        </template>

                        <!-- ClassResults Tree innerhalb des Panels -->
                        <Tree
                            v-model:expanded-keys="treeKeys"
                            :value="createClassResultTreeNodes(
                                item.resultList.id,
                                item.resultList.classResults,
                                item.resultList.isCertificateAvailable,
                                item.resultList.isCupScoreAvailable,
                                item.cupScoreList,
                                matches,
                            )"
                            class="flex flex-col w-full"
                            @node-expand="onNodeExpand"
                        >
                            <template #default="slotProps">
                                <b class="block cursor-pointer" @click="toggleClass(String(slotProps.node.key))">{{ slotProps?.node?.label }}</b>
                            </template>
                            <!-- suppress VueUnrecognizedSlot -->
                            <template #dataTable="slotProps">
                                <EventResultTable
                                    v-if="eventId"
                                    :data="slotProps?.node?.data"
                                    :event-id="eventId"
                                />
                            </template>
                        </Tree>
                    </Panel>
                </div>
                <div
                    v-if="authStore.isAdmin && eventCertificateStatsQuery.data"
                    class="mt-2 font-italic"
                >
                    <Panel
                        v-if="eventCertificateStatsQuery.data.value?.stats.length"
                        :header="
                            t('labels.certificate_stats', {
                                count: eventCertificateStatsQuery.data.value?.stats.length ?? 0,
                            })
                        "
                        header-class="mt-2 text-lg font-bold"
                        toggleable
                        collapsed
                    >
                        <EventCertificateStatsTable :data="eventCertificateStatsQuery.data.value" />
                    </Panel>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* the class row is clickable across its width, and the table (a size container) needs the row's width */
.result-panel :deep(.p-tree-node-label) {
    flex: 1;
    min-width: 0;
}

/* Phones: the nested panel and tree padding would leave the result table half the screen */
@media (max-width: 639px) {
    .result-panel :deep(.p-panel-content),
    .result-panel :deep(.p-tree) {
        padding-inline: 0.25rem;
    }

    .result-panel :deep(.p-tree-node-children) {
        padding-inline-start: 0;
    }

    /* the table sits in a leaf node: drop its toggle spacer and let it scroll instead of overflowing */
    .result-panel :deep(.p-tree-node-leaf > .p-tree-node-content) {
        padding-inline: 0;
    }

    .result-panel :deep(.p-tree-node-leaf > .p-tree-node-content > .p-tree-node-toggle-button) {
        display: none;
    }
}

/* Dark Mode Support */
@media (prefers-color-scheme: dark) {
    h2, h3 {
        color: rgb(229, 231, 235);
    }
}
</style>
