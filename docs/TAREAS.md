# Tareas

Estado: plan 9 (Cuela la mentira) terminado · última actualización 2026-11-02

## Fase 0 · Preparación

- [x] 0.1 Crear `docs/TAREAS.md` y `docs/DECISIONES.md`
- [x] 0.2 Comprobar requisitos: versión de Node, que Docker responde y que `npx supabase --version` funciona (Node v24.20.0, npm 11.19.0, Supabase CLI 2.120.0; Docker no instalado)
- [x] 0.3 Gancho `.githooks/commit-msg` que rechace `Co-Authored-By`, `Generated with`, `Claude` o `Anthropic`; activarlo con `git config core.hooksPath .githooks` y documentarlo en el README
- [x] 0.4 `.gitignore` y `.env.example` con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Aceptación: existen los dos documentos; un commit de prueba con `Co-Authored-By` es rechazado.

## Fase 1 · Esqueleto de la aplicación

- [x] 1.1 App de Next (App Router, TypeScript, `src/`, sin código de ejemplo); `tsconfig` con `strict`, `noUncheckedIndexedAccess` y `noImplicitOverride`
- [x] 1.2 ESLint estricto y Prettier; scripts `lint`, `typecheck`, `test`, `test:db`, `test:e2e`, `format` y `check`
- [x] 1.3 Vitest con un test de humo
- [x] 1.4 Tailwind v4 con tokens de Verbena (CONTEXTO §8); fuentes Archivo y Archivo Black con `next/font`; metadatos, `lang="es"`, `viewport` y color de tema
- [x] 1.5 Componentes base: `Screen`, `Button`, `Card`, `Pill`, `Avatar`, `PlayerChip`, `WaitingBox`, `TextField`, `Dialog`
- [x] 1.6 Módulo único de textos (`src/lib/copy.ts`)
- [x] 1.7 Página `/dev/componentes`, excluida en producción

Aceptación: `npm run check` pasa; `/dev/componentes` a 390 px se parece a la referencia.

## Fase 2 · Base de datos: salas

- [x] 2.1 `supabase init`, inicio de sesión anónimo en `config.toml`, `supabase start` funciona
  - [x] 2.1a `supabase init` y `enable_anonymous_sign_ins = true` en `supabase/config.toml`
  - [x] 2.1b Comprobar que `supabase start` levanta el entorno local
- [x] 2.2 Migración del esquema: `rooms`, `room_players`, `games`, `game_players`, `game_roles`, `votes`, `words` (CONTEXTO §4)
- [x] 2.3 Migración de seguridad: RLS, esquema `private`, `private.is_room_member`, política de lectura de `rooms`, Realtime, `revoke`/`grant`
- [x] 2.4 Funciones auxiliares en `private`: código libre, subir versión, miembro y anfitrión, errores con código, foto del estado, traspasar anfitrión
- [x] 2.5 RPC de sala: `create_room`, `join_room`, `get_room_state`, `set_game`, `kick_player`, `leave_room`
- [x] 2.6 Pruebas pgTAP de todo lo anterior (accesos directos, salas ajenas, códigos, `join_room`, permisos de anfitrión, `leave_room`, traspaso automático, versión estable)

Aceptación: `npm run test:db` pasa tras `supabase db reset`.

## Fase 3 · La sala en la aplicación

- [x] 3.1 Cliente de Supabase e inicio de sesión anónimo perezoso; variables de entorno validadas
- [x] 3.2 Tipos de la foto del estado y validación en tiempo de ejecución
- [x] 3.3 Capa de acciones por RPC y traducción de códigos de error
- [x] 3.4 Hook de sincronización (foto inicial, Realtime, sondeo 10 s, primer plano, reconexión, descarte de fotos antiguas, limpieza) con tests
- [x] 3.5 Función pura `viewFor(snapshot)` con tests de la tabla de CONTEXTO §6
- [x] 3.6 Pantallas 01 (Inicio) y 02 (Tu nombre)
- [x] 3.7 Pantallas 03 (Elegir juego) y 04 (Sala de espera)
- [x] 3.8 Compartir: diálogo con QR y botón de enlace
- [x] 3.9 Screen Wake Lock en la sala
- [x] 3.10 Estados de cargando, sin conexión y sala inexistente; salir con confirmación

Aceptación: dos navegadores en local: crear, unirse por código y enlace, lista en directo, traspaso de anfitrión, recarga sin pedir nombre.

## Fase 4 · Base de datos: El impostor

- [x] 4.1 Migración de palabras (CONTEXTO §9) y `docs/PALABRAS.md`
- [x] 4.2 `start_game`: validaciones, palabra sin repetir, reparto de roles
- [x] 4.3 `open_voting`, `cast_vote`, `close_voting`, `continue_game`, `back_to_lobby`
- [x] 4.4 Abandono y expulsión a media partida en las cuatro fases
- [x] 4.5 Foto del estado con `game`
- [x] 4.6 Pruebas pgTAP (secreto, `start_game`, reparto, `cast_vote`, `close_voting`, victorias, dos impostores, abandonos, palabras sin repetir, entrar tarde)

Aceptación: `npm run test:db` pasa desde cero.

## Fase 5 · El impostor en la aplicación

- [x] 5.1 Pantallas 06 y 07 (reparto), y el botón "Empezar partida" de la sala de espera (ver DECISIONES 3.7)
- [x] 5.2 Pantallas 08 y 09 (votación y espera)
- [x] 5.3 Pantallas 10 y 11 (revelación y empate)
- [x] 5.4 Pantallas 12 (eliminado) y 05 (entrar tarde)
- [x] 5.5 Pantallas 13 y 14 (resultado), volver a jugar y cambiar de juego
- [x] 5.6 Variantes de CONTEXTO §6 no dibujadas

Aceptación: tres navegadores juegan dos partidas seguidas; nada desborda a 360 px.

## Fase 6 · Pruebas de extremo a extremo

- [x] 6.1 Partida feliz con 3 jugadores
- [x] 6.2 Reconexión a media partida
- [x] 6.3 Entrar tarde y jugar la siguiente
- [x] 6.4 Empate y segunda votación
- [x] 6.5 Secreto en el cliente (red y almacenamiento)

Aceptación: `npm run test:e2e` pasa tres veces seguidas.

## Fase 7 · Cierre

- [x] 7.1 Accesibilidad
- [x] 7.2 `README.md`
- [x] 7.3 `docs/DESPLIEGUE.md`
- [x] 7.4 GitHub Actions con `check` y `test:db`
- [x] 7.5 Revisión final contra CONTEXTO
- [x] 7.6 `docs/INFORME.md`

Aceptación: `check`, `test:db` y `test:e2e` pasan; `npm run build` sin avisos; el informe existe.

## Fase 8 · Preparación de la segunda tanda

- [x] 8.1 Leer `docs/JUEGOS.md`, `docs/DECISIONES.md` e `docs/INFORME.md`; recorrer migraciones, funciones SQL, tipos de la foto, `viewFor` y pantallas de El impostor
- [x] 8.2 Comprobar que las tres baterías pasan antes de tocar nada (340 unitarios, 291 pgTAP, 8 e2e)
- [x] 8.3 Anotar en `docs/DECISIONES.md` las diferencias entre `docs/JUEGOS.md` y el código, y cómo se resuelven
- [x] 8.4 Añadir las fases 8–13 a `docs/TAREAS.md`
- [x] 8.5 El impostor en su propia carpeta de juego; la sala elige el juego por `game.type`, sin cambios de comportamiento
- [x] 8.6 `type` en la foto de El impostor y esquema de `game` como unión discriminada de una variante

Aceptación: todas las pruebas existentes pasan sin cambiar ninguna aserción; la app se comporta igual.

## Fase 9 · ¿Quién es más probable que…?

- [x] 9.1 Migración de esquema: `rooms.game` y `games.phase` admiten el juego, `games.total_rounds`, `game_players.score`, tablas `prompts` y `game_rounds`, con RLS y sin políticas
- [x] 9.2 Migración de datos con las preguntas de `probable` y primera versión de `docs/PREGUNTAS.md`
- [x] 9.3 `set_game` acepta `probable`; `probable_start`, `probable_vote`, `probable_close`, `probable_next`
- [x] 9.4 Reglas por rondas: avance automático, incorporación de tardíos al abrir ronda, abandono y expulsión, final anticipado con menos de 3 activos
- [x] 9.5 Variante `probable` en `get_room_state`
- [x] 9.6 Pruebas pgTAP de `probable`
- [x] 9.7 Sala de espera con selector de rondas; selector de juegos con `probable` elegible y su portada
- [x] 9.8 Pantallas de `probable` y su `viewFor`, con tests unitarios
- [x] 9.9 Prueba e2e: 5 rondas con 3 jugadores, con cambio desde El impostor en la misma sala

Aceptación: las tres baterías pasan; en una sala se juega a El impostor, se cambia a `probable`, se juega y se vuelve.

## Fase 10 · ¿Quién lo dijo? y extracción de lo común

- [x] 10.1 Migración: tabla `answers`; `rooms.game` y `games.phase` admiten `quien_lo_dijo`
- [x] 10.2 Migración de datos con las preguntas de `quien_lo_dijo`; ampliar `docs/PREGUNTAS.md`
- [x] 10.3 Extraer lo común de `probable` a auxiliares en `private`; `probable` pasa a usarlas sin tocar sus pruebas
- [x] 10.4 `quien_lo_dijo_start`, `_answer`, `_close_writing`, `_vote`, `_close_voting`, `_next`
- [x] 10.5 Variante `quien_lo_dijo` en `get_room_state`
- [x] 10.6 Pruebas pgTAP de `quien_lo_dijo`
- [x] 10.7 Componentes comunes de juegos por rondas en el cliente; `probable` pasa a usarlos
- [x] 10.8 Pantallas de `quien_lo_dijo` y su `viewFor`, con tests unitarios
- [x] 10.9 Prueba e2e: 5 rondas con 4 jugadores, sin autor en la red antes de la revelación

Aceptación: las tres baterías pasan; no queda lógica duplicada entre los dos juegos en las piezas de 10.3 y 10.7.

## Fase 11 · Una sola pista

- [x] 11.1 Migración: `rooms.game` y `games.phase` admiten `una_pista`; normalización de texto con sus pruebas
- [x] 11.2 `una_pista_start`, `_clue`, `_close_writing`, `_toggle_clue`, `_show_clues`, `_mark`, `_next`; adivino por turno y árbitro
- [x] 11.3 Variante `una_pista` en `get_room_state`
- [x] 11.4 Pruebas pgTAP de `una_pista`
- [x] 11.5 Pantallas de `una_pista` y su `viewFor`, con tests unitarios
- [x] 11.6 Prueba e2e: 5 rondas con 4 jugadores, pista duplicada y anulada a mano, sin palabra en la red del adivino

Aceptación: las tres baterías pasan.

## Fase 12 · Selector y repaso conjunto

- [x] 12.1 Selector de juegos definitivo: cuatro elegibles, dos "Próximamente", sin "La bomba"
- [x] 12.2 Botón de empezar desactivado, con explicación, si faltan jugadores
- [x] 12.3 Entrar tarde con el texto según el juego
- [x] 12.4 Repaso a 360, 390 y 430 px con nombres de 14, 16 jugadores, respuestas de 80 y pistas de 20
- [x] 12.5 Repaso de accesibilidad de las pantallas nuevas
- [x] 12.6 Prueba e2e de sesión larga: los cuatro juegos seguidos con una recarga a mitad de cada uno

Aceptación: las tres baterías pasan tres veces seguidas sin fallos intermitentes.

## Fase 13 · Cierre de la segunda tanda

- [x] 13.1 `README.md` con los cuatro juegos y la estructura por carpetas
- [x] 13.2 `docs/DESPLIEGUE.md` si las migraciones nuevas piden algún paso
- [x] 13.3 Revisión final contra `docs/JUEGOS.md` y "Fuera de alcance"
- [x] 13.4 Ampliar `docs/INFORME.md` con esta tanda

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 14 · Preparación de la tercera tanda

- [x] 14.1 Leer `docs/JUEGOS-2.md`, `docs/DECISIONES.md` (fases 8–13) e `docs/INFORME.md`; repasar las auxiliares de `private` para juegos por rondas y `src/games/rounds`
- [x] 14.2 Comprobar que las tres baterías pasan antes de tocar nada (472 unitarios, 633 pgTAP, 15 e2e)
- [x] 14.3 Anotar en `docs/DECISIONES.md` las diferencias entre `docs/JUEGOS-2.md` y el código, y cómo se resuelven
- [x] 14.4 Añadir las fases 14–18 a `docs/TAREAS.md`

Aceptación: las pruebas existentes pasan sin cambios.

## Fase 15 · ¿Qué prefieres?

- [x] 15.1 Migración: `rooms.game`, `games.game_type` y `games.phase` admiten `que_prefieres`; `prompts` admite el juego y gana `text_b`, obligatoria solo para él
- [x] 15.2 Migración de datos con unos 120 dilemas; ampliar `docs/PREGUNTAS.md`
- [x] 15.3 `set_game` acepta el juego; `que_prefieres_start`, `_choose`, `_close`, `_next` con las auxiliares comunes
- [x] 15.4 Variante `que_prefieres` en `get_room_state`
- [x] 15.5 Pruebas pgTAP de `que_prefieres`
- [x] 15.6 Selector con el juego elegible y su portada (fichas "A" y "B")
- [x] 15.7 Pantallas de `que_prefieres` y su `viewFor`, con tests unitarios
- [x] 15.8 Prueba e2e: 5 rondas con 3 jugadores, con mayoría y con empate

Aceptación: las tres baterías pasan.

## Fase 16 · Palabras prohibidas

- [x] 16.1 Migración: `rooms`, `games` y fases admiten el juego; tabla `taboo_cards` con RLS, sin políticas y con sus `check`; `game_rounds.card_id`
- [x] 16.2 Migración de datos con unas 150 tarjetas y `docs/TARJETAS.md`
- [x] 16.3 `palabras_prohibidas_start`, `_guessed`, `_pass`, `_forbidden`, `_next`; turno de quien describe, quien vigila y ronda anulada
- [x] 16.4 Variante `palabras_prohibidas` en `get_room_state`
- [x] 16.5 Pruebas pgTAP de `palabras_prohibidas`
- [x] 16.6 Selector con el juego elegible y su portada (palabra tachada)
- [x] 16.7 Pantallas de `palabras_prohibidas` y su `viewFor`, con tests unitarios
- [x] 16.8 Prueba e2e: 5 rondas con 4 jugadores, con acierto, prohibida y pase, sin palabra en la red de quien adivina

Aceptación: las tres baterías pasan.

## Fase 17 · Selector y repaso conjunto (tercera tanda)

- [x] 17.1 Selector definitivo: seis juegos elegibles y sin "Próximamente"
- [x] 17.2 Repaso a 360, 390 y 430 px con 16 jugadores, nombres de 14 y los dilemas y tarjetas más largos
- [x] 17.3 Repaso de accesibilidad de las pantallas nuevas en la e2e de accesibilidad de los juegos
- [x] 17.4 Sesión larga con los seis juegos seguidos y una recarga a mitad de cada uno

Aceptación: las tres baterías pasan tres veces seguidas sin fallos intermitentes.

## Fase 18 · Cierre de la tercera tanda

- [x] 18.1 `README.md` con los seis juegos
- [x] 18.2 `docs/DESPLIEGUE.md` si las migraciones nuevas piden algún paso
- [x] 18.3 Revisión final contra `docs/JUEGOS-2.md` y su "Fuera de alcance"
- [x] 18.4 Ampliar `docs/INFORME.md` con esta tanda

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 19 · Preparación de las mejoras

- [x] 19.1 Añadir las fases 19–26 a `docs/TAREAS.md`
- [x] 19.2 Anotar en `docs/DECISIONES.md` lo que entra en alcance y justificar `jsqr`

## Fase 20 · Salir y terminar partida

- [x] 20.1 Botón "Salir" en la cabecera de la sala y de las partidas; la píldora deja de ser pulsable
- [x] 20.2 "Siguiente ronda" y la explicación en la revelación de El impostor
- [x] 20.3 Resultado de todos los juegos: "Fin de la partida", dos botones iguales y el texto para los demás

## Fase 21 · Escanear el QR

- [x] 21.1 Instalar `jsqr` y la función pura que reconoce un enlace o código de sala
- [x] 21.2 Diálogo de cámara y botón "Escanear QR" en el inicio

## Fase 22 · Temáticas y palabras

- [x] 22.1 Migración con las 100 palabras nuevas y `docs/PALABRAS.md`
- [x] 22.2 `impostor_categories` y temáticas en `start_game`, con pgTAP
- [x] 22.3 Selector de temáticas en la sala de espera

## Fase 23 · Temporizador

- [x] 23.1 Migración: tiempo y hora límite; `start_game`, `open_voting` y `close_voting` con el tiempo, y pgTAP
- [x] 23.2 Selector de tiempo, cuenta atrás y cierre al llegar a cero
- [x] 23.3 Prueba e2e: votación que se cierra sola

## Fase 24 · Cómo se juega

- [x] 24.1 Componente de tutorial por pasos y botón en la sala de espera
- [x] 24.2 Pasos e ilustraciones de los seis juegos

## Fase 25 · Avatares

- [x] 25.1 Migración `room_players.avatar`, `set_avatar` y foto, con pgTAP
- [x] 25.2 Las 12 ilustraciones y el `Avatar` que las pinta
- [x] 25.3 Elegir avatar al poner el nombre y cambiarlo en la sala de espera

## Fase 26 · Repaso y cierre de las mejoras

- [x] 26.1 Repaso a 360, 390 y 430 px y de accesibilidad de todo lo nuevo, ampliando las e2e
- [x] 26.2 `README.md`, `docs/DESPLIEGUE.md` y `docs/INFORME.md`

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 27 · Preparación de Luna llena

Plan: `docs/PLAN-5.md`. Sus fases 14–19 son aquí las 27–32 (ver DECISIONES 27.3).

- [x] 27.1 Leer `docs/PLAN-5.md` entero, con el anexo; repasar El impostor (roles secretos, votación, eliminación) y la estructura por carpetas de juego
- [x] 27.2 Comprobar que las tres baterías pasan antes de tocar nada (613 unitarios, 855 pgTAP, 24 e2e)
- [x] 27.3 Anotar en `docs/DECISIONES.md` las diferencias entre el plan y el código
- [x] 27.4 Añadir las fases 27–32 a `docs/TAREAS.md`

Aceptación: baterías en verde; tareas y decisiones escritas.

## Fase 28 · Luna llena: base de datos, reparto y noche

- [x] 28.1 Migración: `rooms.game` y `games.phase` admiten `luna_llena`; `game_roles.role` admite los siete roles; tablas `luna_state`, `luna_night_actions` y `luna_votes`, con RLS y sin políticas
- [x] 28.2 `set_game` acepta `luna_llena`; auxiliares que validan una composición y calculan la recomendada
- [x] 28.3 `luna_llena_start`: validación, reparto aleatorio y estado inicial en `roles`
- [x] 28.4 `luna_llena_night_action` para cada rol, con sus restricciones, y cierre automático de la noche
- [x] 28.5 Resolución de la noche (`luna_llena_close_night` y su auxiliar) y paso a `dawn` con `announcement`
- [x] 28.6 Variante `luna_llena` en `get_room_state` para `roles`, `night` y `dawn`, con `narration` y `spectator`
- [x] 28.7 Pruebas pgTAP de composición, reparto, secreto y noche

Aceptación: `npm run test:db` pasa desde cero, con las pruebas anteriores intactas.

## Fase 29 · Luna llena: base de datos, día, juicio y final

- [x] 29.1 `luna_llena_continue` con todas sus transiciones
- [x] 29.2 Elección de alcalde
- [x] 29.3 Juicio: acusación, veredicto, cierre forzado y voto doble del alcalde
- [x] 29.4 Cazador: fase `hunter`, disparo y salto
- [x] 29.5 Comprobación de victoria y `result` en la foto
- [x] 29.6 Abandono y expulsión en cada fase
- [x] 29.7 Resto de la foto: `public_votes`, `accused_id`, `mayor_id` y todas las claves de `narration`
- [x] 29.8 Pruebas pgTAP de transiciones, juicio, cazador, bufón, victorias, abandonos, partidas completas y secreto de extremo a extremo

Aceptación: `npm run test:db` pasa desde cero.

## Fase 30 · Luna llena: cartas, sala y noche

- [x] 30.1 Las siete ilustraciones SVG y la carta de rol, también en `/dev/componentes`
- [x] 30.2 Textos del juego: roles, bandos, efectos y guion del narrador
- [x] 30.3 Esquema `zod` de la variante, acciones, errores y `viewFor`, con tests unitarios
- [x] 30.4 Sala de espera: lobos, roles opcionales, composición y aviso
- [x] 30.5 Caja del narrador
- [x] 30.6 Reparto con la carta y botón para volver a verla
- [x] 30.7 Noche de cada rol, espera tras actuar, amanecer y aviso a los enamorados

Aceptación: `npm run check` pasa; con seis navegadores se reparte, se juega una noche y se ve el amanecer.

## Fase 31 · Luna llena: día, juicio y final

- [x] 31.1 Elección de alcalde y su distintivo
- [x] 31.2 Día, votación de acusación y defensa
- [x] 31.3 Veredicto y ejecución
- [x] 31.4 Turno del cazador
- [x] 31.5 Vista de espectador
- [x] 31.6 Resultado
- [x] 31.7 Pruebas e2e con seis contextos y vista de móvil

Aceptación: las tres baterías pasan tres veces seguidas sin fallos intermitentes.

## Fase 32 · Cierre de Luna llena

- [x] 32.1 Selector con Luna llena elegible, portada del lobo y rango de 6 a 16; pasos de "Cómo se juega"
- [x] 32.2 Repaso a 360, 390 y 430 px con 16 jugadores y nombres de 14
- [x] 32.3 Repaso de accesibilidad de las pantallas nuevas
- [x] 32.4 Revisión final contra las secciones 1 a 10 del plan y su "Fuera de alcance"
- [x] 32.5 `README.md` y, si hace falta, `docs/DESPLIEGUE.md`
- [x] 32.6 Ampliar `docs/INFORME.md`

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 33 · El lobo: composición libre

Plan: `docs/PLAN-6.md` (issue #13).

- [x] 33.1 Migración: vidente opcional, bruja y asesino como roles, validación de integridad y reparto exacto, con pgTAP
- [x] 33.2 Cliente: composición, avisos de equilibrio, selector sin tope de equilibrio y "Usar la recomendada", con tests

Aceptación: la app funciona igual con los roles de siempre y acepta composiciones antes prohibidas.

## Fase 34 · El lobo: bruja y asesino en el servidor

- [x] 34.1 Migración: pociones, acción de la bruja, asesino, resolución de la noche, victoria, proyección privada y abandono
- [x] 34.2 Pruebas pgTAP de bruja, asesino, victoria, secreto y partidas completas

Aceptación: `npm run test:db` pasa desde cero.

## Fase 35 · El lobo: bruja y asesino en el cliente

- [x] 35.1 Esquemas `zod`, acción de la bruja, errores nuevos, `viewFor` y funciones de vista, con tests
- [x] 35.2 Cartas e ilustraciones de bruja y asesino, también en `/dev/componentes`
- [x] 35.3 Noche de bruja y asesino, aviso privado de la bruja, causas públicas, espectador, resultado y `win_killer`
- [x] 35.4 "Cómo se juega" con los roles nuevos

Aceptación: `npm run check` pasa.

## Fase 36 · El lobo: validación y cierre

- [x] 36.1 E2E: sin vidente ni aldeanos, 4 lobos de 5, bruja y asesino hasta el final, recarga de la bruja y secreto en red
- [x] 36.2 Repaso a 360, 390 y 430 px y de accesibilidad
- [x] 36.3 `docs/DECISIONES.md`, `docs/INFORME.md` y `README.md`

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 37 · A dados: integración en la plataforma

Plan: `docs/PLAN-7.md` (issue #12).

- [x] 37.1 `isRoundGame` con la lista explícita de juegos por rondas, con test
- [x] 37.2 Migración: `rooms.game`, `games.game_type` y `games.phase` admiten `dados`; `set_game` acepta `dados`, con pgTAP
- [x] 37.3 Cliente: `dados` en el selector con su portada, descripción y «2 o 4»

Aceptación: A dados se elige en el selector; los demás juegos funcionan igual.

## Fase 38 · A dados: servidor

- [x] 38.1 Migración: estado, bandos, puntuación, `dados_start`, `dados_place`, final, empate, abandono y foto
- [x] 38.2 Pruebas pgTAP de puntuación, ataque, turnos, columna llena, final, salidas, volver a jugar y entrada tardía

Aceptación: `npm run test:db` pasa desde cero.

## Fase 39 · A dados: cliente

- [x] 39.1 Esquema `zod` de la variante, acciones, errores y `viewFor`, con tests
- [x] 39.2 Sala de espera: modalidad, «Quién juega» y validación de equipos
- [x] 39.3 Partida: dados, tableros, turno propio, espera y espectador
- [x] 39.4 Resultado y «Volver a jugar»
- [x] 39.5 «Cómo se juega»

Aceptación: `npm run check` pasa.

## Fase 40 · A dados: validación y cierre

- [x] 40.1 E2E de 1 contra 1 y de 2 contra 2 con espectador
- [x] 40.2 Repaso a 360, 390 y 430 px y de accesibilidad
- [x] 40.3 `docs/DECISIONES.md`, `docs/INFORME.md` y `README.md`

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 41 · Movimiento: base

Plan: `docs/PLAN-8.md`.

- [x] 41.1 Plan, tareas y decisión de que `docs/CONTEXTO.md` §8 queda ampliado
- [x] 41.2 Tokens de duración y curva, keyframes, utilidades, Hundir con tokens y movimiento reducido
- [x] 41.3 La sincronización guarda la foto anterior y olvida la continuidad al cargar, reconectar o volver a la pestaña
- [x] 41.4 Transiciones, consecutividad, escalonado y cambio de fase genéricos, con tests
- [x] 41.5 Entrada de la tarjeta protagonista y fantasma de la vieja; Playwright con `reducedMotion: 'reduce'`

Aceptación: `check` y `test:e2e` pasan; un cambio de fase anima la tarjeta y la recarga no.

## Fase 42 · Movimiento: plataforma y El impostor

- [x] 42.1 Sala de espera, avisos, errores de campo y diálogo del QR
- [x] 42.2 Eventos de El impostor con tests
- [x] 42.3 Votación, revelación, empate y resultado de El impostor

Aceptación: `npm run check` pasa.

## Fase 43 · Mantener para mirar

- [x] 43.1 Tapa del reparto con puntero, teclado y clic sin puntero, con tests
- [x] 43.2 «Cómo se juega» y pruebas e2e del reparto

Aceptación: `check` y `test:e2e` pasan.

## Fase 44 · Movimiento: El lobo

- [x] 44.1 Eventos de El lobo con tests de privacidad por rol
- [x] 44.2 Telón de la noche y del amanecer
- [x] 44.3 Giro de la carta, amanecer, votaciones, veredicto, cazador y resultado

Aceptación: `npm run check` pasa.

## Fase 45 · Movimiento: A dados

- [x] 45.1 Eventos de A dados con tests
- [x] 45.2 Tirada, colocar, pareja o trío, ataque, cambio de turno y final

Aceptación: `npm run check` pasa.

## Fase 46 · Movimiento: validación y cierre

- [x] 46.1 E2E con movimiento activado por juego y recarga a mitad de secuencia
- [x] 46.2 Repaso a 360, 390 y 430 px
- [x] 46.3 `docs/DECISIONES.md` e `docs/INFORME.md`

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 47 · Cuela la mentira: integración

Plan: `docs/PLAN-9.md` (issue #30).

- [x] 47.1 Plan, tareas y decisión de que `docs/PLAN-9.md` amplía `docs/JUEGOS.md` con un juego nuevo
- [x] 47.2 `rooms.game`, fases y `set_game` admiten `cuela_la_mentira`, con pgTAP
- [x] 47.3 Rondas por defecto por juego; el juego en el selector con su portada, en la sala de espera con el límite de 3 a 10 y en «Cómo se juega»

Aceptación: `check` y `test:db` pasan; las pruebas de los otros juegos, sin tocarlas.

## Fase 48 · Cuela la mentira: servidor

- [x] 48.1 Tablas, `normalize_answer`, elección de pregunta y las seis acciones, con salidas, entradas tardías y pgTAP
- [x] 48.2 Variante de la foto y pruebas de secreto

Aceptación: `test:db` pasa partiendo de `supabase db reset`.

## Fase 49 · Cuela la mentira: cliente

- [x] 49.1 Esquema, acciones, errores y `viewFor`, con tests
- [x] 49.2 Pantallas de escribir, votar, revelación y resultado
- [x] 49.3 Movimiento de la revelación

Aceptación: `npm run check` pasa.

## Fase 50 · Cuela la mentira: contenido

- [x] 50.1 Las 40 preguntas, su migración de datos y `docs/MENTIRAS.md`, con pgTAP del contenido

Aceptación: `test:db` pasa.

## Fase 51 · Cuela la mentira: validación y cierre

- [x] 51.1 E2E de una partida de dos rondas y del secreto en red
- [x] 51.2 Repaso a 360, 390 y 430 px y accesibilidad
- [x] 51.3 `docs/DECISIONES.md` e `docs/INFORME.md`

Aceptación: `check`, `test:db`, `test:e2e` y `build` pasan sin avisos.

## Fase 55 · A solas: reglas

Plan: `docs/PLAN-11.md`. Las fases 52 a 54 están en la rama de `docs/PLAN-10.md`.

- [x] 55.1 Especificación, maqueta, plan y decisiones
- [ ] 55.2 Partida guardada en el móvil y reglas de sudoku y solitario, con tests

## Fase 56 · A solas: pantallas

- [ ] 56.1 Entrada en el inicio, sección, sudoku y solitario

## Fase 57 · A solas: validación y cierre

- [ ] 57.1 E2E de los dos juegos, teclado, arrastre, sin conexión y 360, 390 y 430 px
- [ ] 57.2 Tests de componentes y repaso visual frente a la maqueta
- [ ] 57.3 `test:e2e` completo y `build`; `docs/INFORME.md` y README

Aceptación: `check`, `test:e2e` y `build` pasan sin avisos.

## Bloqueos

- Ninguno. (Resuelto: Docker Desktop instalado. Su `docker.exe` está en `AppData\Local\Programs\DockerDesktop\resources\bin` y no en el PATH de Git Bash, pero la CLI de Supabase lo encuentra.)

## Descubierto por el camino

- [x] D.1 (para 5.1 y 5.5) Ajustar el tamaño de la palabra y de los titulares a su longitud: a 360 px una palabra de 6 letras en `text-display-lg` ya no cabe en la tarjeta protagonista. La `Card` parte palabras para no desbordar, pero partir la palabra secreta queda mal.
- [x] D.2 (Luna llena, a petición de Fran) Quitar la segunda votación del juicio: el acusado dice sus últimas palabras y el narrador lo ahorca
- [x] D.3 (a petición de Fran) Luna llena pasa a llamarse El lobo, se juega desde 4 jugadores y sale la primera en el selector; en la sala de espera, el anfitrión cambia de juego pulsando la píldora, que ahora parece un botón
- [x] D.4 (a petición de Fran) Los avatares pasan a ser las 11 imágenes de `public/avatars/` en lugar de los 12 dibujos con formas
- [x] D.5 (a petición de Fran) README de cierre de la primera versión, con capturas reales de cada juego e ilustraciones de recorrido, arquitectura y secreto
- [x] D.6 (a petición de Fran) Subir Next a 16.4.3 por las vulnerabilidades de la 16.4.0
- [x] D.7 (a petición de Fran) El impostor recibe una pista propia de cada palabra en lugar de la categoría
- [x] D.8 (a petición de Fran) Arreglar las animaciones que fallan en el móvil: la tapa del reparto y la carta de El lobo se cerraban al mover el dedo, y la tarjeta que sale al cambiar de fase repetía sus animaciones
- [x] D.9 (a petición de Fran) Recuperar la sesión anónima cuando su usuario ya no existe: crear sala o unirse daba "Algo ha fallado"
