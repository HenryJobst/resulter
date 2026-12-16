# Product

<!-- impeccable:product-schema 1 -->

> [Deutsch](PRODUCT.de.md) · **English**

## Platform

web

## Users

Two primary audiences with separate jobs, served separately:

- **Competitors** look up result lists, cup standings and split-time analyses, and download their certificates.
- **Organisers** of orienteering competitions import result files, maintain master data (organisations, persons, media), calculate cup points and design certificates.

## Product Purpose

Resulter publishes orienteering competition results in one place: detailed result lists, regional cup standings, split-time analyses and certificates that competitors download themselves. Self-service certificates designed by the organiser save paper at award ceremonies.

## Positioning

One place for orienteering results that combines regional cup rankings, advanced split-time analysis and organiser-designed certificates for every participant to download.

## Operating Context

- Results appear online days after the competition, so nobody reads them at the finish. Visitors come for a competition or for a cup; neither comes first.
- Organisers import IOF XML result files, then publish results, calculate cup points and enable certificate download per event.
- Regional cups and rankings: German Nebel-Cup, Kristall-Cup and North-East Ranking.
- Sign-in with roles for management functions.

## Capabilities and Constraints

- Split-time analysis: ranking, mental resilience, anomaly detection, hanging detection.
- Certificate layout editor with graphic, form and JSON modes, output as PDF.
- Bilingual interface and documentation (German and English).
- Frontend: Vue 3, OpenVue, Tailwind.
- Possible later, not committed: generalised cups, recommended course lengths.

## Brand Commitments

- The name is **Resulter**.

## Evidence on Hand

- User manual with screenshots of the real interface using sample data: `docs/manual/`.
- Existing logo files: `frontend/src/assets/`.
- No testimonials, usage figures or benchmarks; do not invent any.

## Product Principles

1. Competitors and organisers get interfaces shaped to their own jobs.
2. Results, standings, analyses and certificates stay together in one place.
3. Digital self-service replaces paper where it can.
4. The organiser controls how their certificate looks.

## Accessibility & Inclusion

- WCAG 2.2 AA is required.
- Light and dark mode are both first-class.
