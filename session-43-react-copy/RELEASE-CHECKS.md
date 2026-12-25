# Pokédex release checks

## Automated tests

Run `node --test test/filterRoster.test.js` from the project folder.

Expected checks:
- `squ` + Water returns Squirtle.
- `squ` + Fire returns no Pokémon.
- `  SQU  ` + All returns Squirtle.
- Empty search + All returns the complete roster in its original order.
- A dual-type Pokémon matches its second type.

Test result: Not run against the full project yet.

## Production preview

1. Run `npm run build`.
2. Run `npm run preview` and open the address printed by Vite.
3. At `/pokemon`, search `squ` with Fire, then Water.
4. Use Tab and Enter to open Squirtle at `/pokemon/7`.
5. Refresh `/pokemon/7`, then use Back to roster.
6. Check `/pokemon/999` and `/login` display their respective missing-page messages.

Preview URL: Not recorded yet.
Build result: Not tested yet.
Browser results: Not tested yet.
