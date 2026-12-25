# Professor Lil's Pokédex

A React Pokédex with a live catalogue, team builder, comparisons and an eight-round quiz.

## Run locally

1. Install dependencies: `npm install`
2. Start development: `npm run dev`
3. Build: `npm run build`
4. Preview: `npm run preview`

## Routes

- `/`: Original Pokédex and Field Notebook
- `/pokemon`: National Pokédex catalogue
- `/pokemon/:id`: Pokémon details
- `/team`: Team builder
- `/compare`: Stat comparison
- `/quiz`: Who's That Pokémon?
- `/about`: About

## Data

Pokémon data is loaded from [PokéAPI](https://pokeapi.co/). The original local roster and custom descriptions are retained in `src/pokemon.js`. The sample mode uses the first 25 local entries. Team, notebook and quiz records are stored in browser localStorage.

## Deployment

Import the repository into Vercel using the Vite preset. The `vercel.json` file provides a rewrite for React Router deep links. Copy the production URL after deploying.

## Known limitations

The live catalogue loads many Pokémon from PokéAPI and may take time on slow connections. Network access is needed for new live facts and type matchup calculations. Sample mode is a limited fallback, not a complete offline Pokédex. Quiz silhouettes use sprite images from the PokéAPI sprite repository.
