# La Previa: A solas (sudoku y solitario)

Ampliación de alcance pedida por Fran y aprobada el 2026-12-16. Qué hace cada pantalla y sus criterios de aceptación están en `02-DOCS/wiki/sdd/specs/a-solas.md`; el aspecto y los textos, en `docs/maqueta-a-solas.html`. Este documento dice cómo se construye y en qué orden. Donde contradiga a `docs/CONTEXTO.md`, manda este, solo para esta sección.

## 1. Lo que cambia de las reglas

- **Las reglas de los juegos de «A solas» viven en el cliente.** `CLAUDE.md` lo prohíbe para que nadie haga trampas a los demás; aquí no hay nadie más. La excepción es de `src/solo/` y de nada más: los juegos de sala siguen yendo por RPC.
- **Tres rutas nuevas:** `/a-solas`, `/a-solas/sudoku` y `/a-solas/solitario`. `docs/CONTEXTO.md` §6 hablaba de dos en total.
- **Ni Supabase ni identidad.** Nada de `src/solo/` importa de `src/lib/supabase.ts` ni de `src/lib/actions.ts`.
- Cronómetro, marcas y estadísticas siguen fuera.

## 2. Arquitectura

```
src/solo/
  random.ts         Azar inyectable y barajar
  saved.ts          Una partida guardada en el móvil: leer, validar con zod, escribir y avisar
  SoloScreen.tsx    Pantalla con «volver», nombre del juego y «?»
  …                 Diálogos y resultado que comparten los dos juegos
  sudoku/           board (vecinas, candidatos), generate, state (acciones puras) y pantallas
  solitario/        deck, rules, state (acciones puras), useDrag y pantallas
```

- **La partida guardada es el estado.** Cada pantalla lee la partida con `useSyncExternalStore` y cada acción es una función pura `(partida, …) → partida` cuyo resultado se guarda. Recargar no es un caso especial.
- **Estado local solo para interfaz:** casilla o carta elegida, modo notas, diálogo abierto y aviso.
- **Lo guardado se valida entero** (tamaños, números y que estén las 40 cartas una sola vez). Si no cuadra, se trata como si no hubiera partida. Si el navegador no deja guardar, la partida sigue en memoria.
- **Arrastrar es un atajo.** Todo se puede hacer tocando o con el teclado.

## 3. Sudoku

- Se llena un tablero al azar y se quitan números por parejas simétricas mientras la solución siga siendo única.
- En fácil y medio solo se quita un número si el tablero sigue saliendo con candidatos únicos y únicos ocultos. Un difícil que salga así se descarta y se genera otro.

## 4. Solitario

- Carta = `palo × 10 + rango`, de 0 a 39.
- Solo hay una función que decide los destinos de una carta; la usan tocar, marcar y soltar.
- «No quedan jugadas» significa que nada de esto es posible: subir una carta, colocar una del mazo, mover una columna entera para destapar, o apartar cartas para que suba la de debajo.

## 5. Sistema visual

- Tokens nuevos: `--radius-naipe` (7 px), `--text-note` (10 px) y la utilidad `dorso` para el reverso de las cartas.
- Cartas y líneas del sudoku con borde de 1 o 2 px: con 3 no cabe el dibujo.
- Un movimiento nuevo, **deslizar**: la carta va de donde estaba a donde queda. 240 ms, solo `transform`.

## Fases

Ver `docs/TAREAS.md`, fases 55 a 57. La numeración deja libres de la 52 a la 54, que usa `docs/PLAN-10.md` en otra rama.
