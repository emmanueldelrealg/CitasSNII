# SNII·Citas — Clasificador de Citas Académicas

Herramienta web para clasificar las citas académicas de investigadores según los criterios del **Sistema Nacional de Investigadoras e Investigadores (SNII)** de México, operado por la **Secihiti** (antes CONACYT).

> **Herramienta no oficial.** No afiliada al SNII ni a la Secihiti. Datos de [OpenAlex](https://openalex.org) (CC0).

## Demo

**https://emmanueldelrealg.github.io/CitasSNII/**

## Clasificación de citas

| Tipo | Descripción |
|------|-------------|
| **Tipo A** | Completamente independiente — ningún autor del citante es coautor del citado |
| **Tipo B** | Sin autocita directa — el investigador NO es autor del citante (incluye Tipo A) |
| **Tipo C** | Autocita — el investigador es autor del citante |

Relación garantizada: `Total ≥ Tipo B ≥ Tipo A`

## Funcionalidades

- Búsqueda por **ORCID**, por **nombre** o por **DOI**
- Filtro temporal opcional (presets "Últimos 3/5 años" o rango personalizado)
- Barra de progreso con pasos descriptivos
- Tarjetas resumen A/B/C con filtrado interactivo
- Lista colapsable de obras con detalle de cada cita
- Exportación a **CSV compatible con Excel** (UTF-8 BOM)

## Fuente de datos

[OpenAlex](https://openalex.org) — API pública, gratuita, sin registro.

## Ejecución local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Stack

- [Next.js 14](https://nextjs.org) (App Router, TypeScript)
- [Tailwind CSS](https://tailwindcss.com)
- Componentes UI propios inspirados en shadcn/ui
- Sin backend — todo el fetch se hace desde el cliente

## Créditos

Inspirado en [snii-citas.onrender.com](https://snii-citas.onrender.com), herramienta original creada por **Ricardo Aguilar Garay** ([ORCID 0000-0002-3566-1330](https://orcid.org/0000-0002-3566-1330)).

Datos proporcionados por [OpenAlex](https://openalex.org) bajo licencia CC0.
