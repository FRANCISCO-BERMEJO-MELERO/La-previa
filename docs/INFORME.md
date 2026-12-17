# Informe final

## A solas (fases 55 a 57)

Estado al cerrar `docs/PLAN-11.md`, el 17 de diciembre de 2026.

### Resumen

Hay una sección nueva para jugar sin grupo, con sudoku y solitario de baraja española. Se entra desde el inicio, no crea sala ni identidad y funciona sin conexión una vez abierta. La partida se guarda en el móvil a cada jugada.

| Comprobación                             | Resultado                             |
| ---------------------------------------- | ------------------------------------- |
| `npm run check` (lint, tipos, unitarios) | 1087 tests en 94 archivos, sin avisos |
| `npm run test:e2e`                       | 53 pruebas quietas y 7 con movimiento |
| E2E de A solas con movimiento, aparte    | 10 pruebas                            |
| `npm run build`                          | Termina; ver incidencias              |

No hay cambios de SQL, así que `test:db` no se ha pasado.

### Qué está hecho

- **Sudoku**: tres niveles con solución única. Fácil y medio salen sin adivinar.
- **Solitario**: siete columnas cambiando de palo, tocando o arrastrando, con deshacer, aviso de que no quedan jugadas y «Terminar».
- **Pruebas**: reglas (200 sudokus por nivel), pantallas, y e2e de partidas completas, recarga, sin conexión, teclado, arrastre, datos guardados estropeados y desborde a 360, 390 y 430 px.

### Qué no está hecho o no se ha podido verificar

- **No se ha jugado en móviles reales.** El arrastre se ha probado con ratón, no con el dedo.
- **No todos los repartos del solitario tienen solución.** En la simulación la tenían al menos el 96,5 % de 400.
- **El repaso visual frente a la maqueta se ha hecho a 390 px**, mirando capturas.

### Incidencias

- **`next build` y `next dev` se cortan a veces con un aviso de vulnerabilidad de Next 16.4.3** y terminan bien al repetirlos. La versión no se ha cambiado en esta rama.

### Qué revisar primero

1. **El solitario en tu móvil**: arrastrar, y si las cartas se leen bien con columnas largas.
2. **El nivel Difícil del sudoku**, por si se pasa o se queda corto.

## Cuela la mentira (fases 47 a 51)

Estado al cerrar `docs/PLAN-9.md`, el 2 de noviembre de 2026.

### Resumen

Hay un juego nuevo, Cuela la mentira, para 3 a 10 personas y 5 rondas por defecto. Sale una pregunta con una respuesta real sorprendente y cada uno escribe una mentira que suene a verdad. Después todos votan cuál es la buena entre la verdad, las mentiras y, si hacen falta, las de «la casa». Se gana acertando (2 puntos) y colando la mentira propia (1 punto por cada voto).

Todas las reglas están en Postgres: escribir, fundir mentiras iguales, completar hasta 3 opciones, barajar, votar, puntuar y gestionar quien se va o llega tarde. La foto no trae la verdad, los autores ni los votos ajenos hasta la revelación. El banco tiene 40 preguntas comprobadas en la web, listadas en `docs/MENTIRAS.md`.

La rama `feat/cuela-la-mentira` sale de `feat/movimiento`, que entonces aún no estaba en `develop`, y lleva un commit por tarea.

| Comprobación                               | Resultado                             |
| ------------------------------------------ | ------------------------------------- |
| `npm run check` (lint, tipos, unitarios)   | 1030 tests en 90 archivos, sin avisos |
| `npm run test:db` tras `supabase db reset` | 1545 pruebas pgTAP en 62 archivos     |
| `npm run test:e2e`                         | 42 pruebas quietas y 7 con movimiento |
| `npm run build`                            | Sin avisos                            |

### Qué está hecho

- **Plataforma**: el juego aparece en el selector con su portada y su color, y tiene 4 pasos de «Cómo se juega». Las rondas por defecto dependen del juego: 5 en Cuela la mentira y 10 en los demás. Con más de 10 personas en la sala no se puede empezar, y el vestíbulo lo explica.
- **Base de datos**: tablas de preguntas, opciones, autores y votos, con RLS y sin políticas, y seis RPC. Al escribir la verdad o una variante aceptada, se avisa y el envío no se gasta; mayúsculas, tildes, signos y un artículo inicial no cuentan. Las mentiras iguales se funden en una opción con varios autores. Las opciones llevan identificador opaco y orden barajado. No se puede votar la mentira propia.
- **Salidas y llegadas**: quien se va mientras se escribe pierde su mentira. Si se va durante la votación, su opción se queda y su voto se borra. Con menos de 3 activos, la partida termina. Quien llega tarde mira la partida y entra en la ronda siguiente si hay sitio.
- **Pantallas**: escribir (con contador de 80 y aviso naranja de la verdad), votar (elegir y confirmar con «Es esta»; la mentira propia, deshabilitada), revelación (sello «La verdad», explicación, «La coló…», «La casa», «(se ha ido)» y puntos que cuentan) y resultado. El movimiento sigue `docs/PLAN-8.md`.
- **Pruebas**: pgTAP de cada función con sus rechazos, unitarias de vista, pantallas y movimiento, una e2e con tres jugadores (verdad rechazada, mentiras fundidas, engaño, secreto en red, recarga a mitad de la votación, cinco rondas y «Volver a jugar») y una e2e de desborde y accesibilidad a 360, 390 y 430 px.

### Qué no está hecho o no se ha podido verificar

- **La votación con 10 opciones largas no tiene e2e**: harían falta 10 navegadores a la vez. Se ha comprobado con 3 mentiras de 80 caracteres a los tres anchos (DECISIONES 51).
- **No se ha jugado en móviles reales ni con un grupo.**
- **Cada pregunta del banco cita una sola fuente**, y la calidad de las fuentes es desigual: van de diccionarios y museos a webs de divulgación (DECISIONES 50).

### Incidencias

- **Un commit salió con el lint en rojo** (49.3). Se arregló en el commit siguiente (DECISIONES 51).
- **La primera tanda completa de e2e se cortó por falta de memoria** en el equipo, con 4 pruebas hechas y el servidor de desarrollo caído. Se repitió entera con el equipo más libre.
- **La repetición encontró un fallo real en la e2e 7.1**: con la novena portada, «Abrir la sala» quedaba a más de 10 pulsaciones de Tab. Se subió el límite a 12 y la tanda completa se pasó otra vez (DECISIONES 51).
- **En la tanda previa a empezar, la e2e de secreto 6.5 agotó el tiempo una vez** por carga y pasó al repetirla sola.

### Qué revisar primero

1. **Leer `docs/MENTIRAS.md` antes de jugar.** Ninguna pregunta va marcada como «Sin comprobar en la web», pero una verdad equivocada estropea la ronda: el grupo acierta y la app dice que no.
2. **La votación a 360 px con 10 opciones largas**: que se lea, que no haya que hacer mucho desplazamiento y que «Es esta» se encuentre.
3. **Si se entiende «La casa» en la revelación**: que el grupo sepa que esas opciones no las escribió nadie de la mesa.

## Movimiento (fases 41 a 46)

Estado al cerrar `docs/PLAN-8.md`, el 30 de octubre de 2026.

### Resumen

La Previa ya se mueve: un sistema de animaciones pequeño y siempre igual para la plataforma, El impostor, El lobo y A dados. Seis movimientos con nombre (Hundir, Caer, Sello, Sacudida, Contar y Cambio de fase), con sus tokens de duración y curva en Tailwind. Las animaciones salen de comparar la foto anterior con la nueva en una función pura por juego; nunca de pulsar un botón. Así, quien pulsa y quien mira ven lo mismo. Con movimiento reducido no se anima nada.

El reparto de El impostor cambia de forma de jugar: la palabra queda bajo una tapa y se ve solo mientras se mantiene pulsada.

No se ha tocado la base de datos. Todo está en la rama `feat/movimiento`, con un commit por tarea y una pull request por fase hacia `develop`.

| Comprobación                               | Resultado                                       |
| ------------------------------------------ | ----------------------------------------------- |
| `npm run check` (lint, tipos, unitarios)   | 959 tests en 84 archivos, sin avisos            |
| `npm run test:db` tras `supabase db reset` | 1412 pruebas pgTAP en 58 archivos (sin cambios) |
| `npm run test:e2e`                         | 40 pruebas quietas y 6 con movimiento           |
| `npm run build`                            | Sin avisos                                      |

### Qué está hecho

- **Base**: tokens, keyframes y utilidades; el botón principal se hunde con los tokens; regla de movimiento reducido. La sincronización guarda la foto anterior y olvida el hilo al cargar, fallar, reconectar o volver a la pestaña. Una función genérica decide si dos fotos son consecutivas y escalona las secuencias sin pasar de 1,6 s.
- **Cambio de fase en todos los juegos**: la tarjeta protagonista entra desde la derecha y la vieja sale hacia la izquierda como copia fantasma inerte.
- **Plataforma**: la fila de quien entra en la sala cae; los avisos, los errores de acción y el diálogo del QR caen; el campo con error tiembla.
- **El impostor**: votos que caen mientras se vota, con el marcador que cuenta; sello en la revelación; empate que cae; resultado con titular sellado e impostores que caen de uno en uno. Mantener para mirar en el reparto, con dedo, teclado y lector de pantalla.
- **El lobo**: telón al anochecer y al amanecer, igual en todos los móviles; muertos que caen con su sello; votaciones que caen y cuentan; «Ahorcado» en la horca; giro de la carta al volver a mirarla; resultado como el de El impostor.
- **A dados**: tirada, dado que sube o baja a su hueco, sello «×2» o «×3», ataque con dados que revientan y «−N» que flota, marcadores que cuentan y resultado que cuenta.
- **Privacidad**: los eventos solo leen lo que ven todos. Un test compara los de los nueve roles de El lobo y los de jugador e impostor en el reparto, la noche y el amanecer.
- **Pruebas**: unitarias de cada función de eventos (incluida la privacidad y que ninguna secuencia pase de 1,6 s) y de las pantallas en movimiento. En e2e, las pruebas de siempre corren con movimiento reducido y una tanda «movimiento» juega una partida corta de El impostor, El lobo y A dados con las animaciones activas, recarga a mitad de los votos, del amanecer y de un ataque, y mira el desborde a 360 px.

### Qué no está hecho o no se ha podido verificar

- **El cierre de la votación de El impostor no se anima como dice el plan.** La foto nunca trae a quién votó cada uno ni el recuento, y conseguirlo exigiría tocar la base de datos. Se animan en su lugar los votos que llegan mientras se vota (DECISIONES 42).
- **«Se salva» no existe en El lobo** desde que no hay segunda votación (D.2), así que no hay sello que poner.
- **La carta de El lobo no tiene dorso en el reparto**: gira al volver a mirarla durante la partida (DECISIONES 44).
- **No se ha probado en móviles reales.** La fluidez solo se ha visto en el ordenador.

### Incidencias

- **Dos e2e fallaron en falso en la primera tanda** porque `next dev` recargó un archivo a medio editar mientras corrían. A partir de ahí, cada commit se verificó en una copia aparte del índice, compilada para producción.
- **Un guion de preparación de commits repitió un texto** en tres secciones de `copy.ts` en el commit 42.3; se corrigió en un commit propio.
- **La e2e de A dados con movimiento encontró un fallo real**: el dado roto que revienta se leía como un dado de la mesa. Se corrigió y se probó.
- **La e2e de empate (6.4) falló una vez** en la tanda completa y pasó al repetirla sola y en la tanda siguiente; no se ha visto otra vez.
- **GitHub devolvió errores 502** al fusionar y al abrir pull requests; se reintentó hasta que constaron hechas.

### Qué revisar primero

1. **El telón de la noche con varios móviles a la vez**: que baje a la vez en todos y que nadie pueda deducir nada de cómo se mueve su pantalla.
2. **Mantener para mirar en el reparto**: que se entienda sin explicarlo, que la tapa no deje ver nada de reojo y que con el dedo se sostenga cómodo.
3. **Si el rebote resulta excesivo en algún sitio** (`ease-golpe` en las tarjetas que entran, los sellos y los dados).
4. **En un Android de gama baja**: la votación con 8 personas, el amanecer con dos muertos y el ataque de A dados. Comprobar que van fluidos.

## A dados (fases 37 a 40)

Estado al cerrar `docs/PLAN-7.md` (issue #12), el 26 de octubre de 2026.

### Resumen

A dados, el octavo juego, está hecho de principio a fin. Es un duelo de dados por columnas en 1 contra 1 o 2 contra 2. El servidor tira el dado y quien juega elige columna. Los dados iguales de una columna multiplican y rompen los del mismo valor en la columna rival. La partida acaba cuando un tablero se llena. El resto de la sala mira en directo.

Todo está en la rama `feat/a-dados`, que sale de `develop`, en un commit por tarea. Las tareas que no se pueden separar van juntas y está anotado en `docs/DECISIONES.md`. No se ha subido la rama ni abierto la PR (llevará «Closes #12»).

| Comprobación                               | Resultado                            |
| ------------------------------------------ | ------------------------------------ |
| `npm run check` (lint, tipos, unitarios)   | 840 tests en 72 archivos, sin avisos |
| `npm run test:db` tras `supabase db reset` | 1402 pruebas pgTAP en 57 archivos    |
| `npm run test:e2e`                         | 39 pruebas                           |
| `npm run build`                            | Sin avisos                           |

Las tres e2e de A dados pasaron además tres veces seguidas después del último cambio. Hay dos migraciones nuevas, que se aplican con `npx supabase db push` como siempre. No traen contenido que revisar.

### Qué está hecho

- **Plataforma**: `isRoundGame` usa una lista explícita de juegos por rondas, así que A dados no hereda las rondas ni el «entras en la siguiente ronda». La sala y la partida admiten `dados`, con su portada en el selector y «Cómo se juega».
- **Servidor**: `dados_start` y `dados_place`, con puntuación `v × n²`, ataque, turnos alternos (también dentro del equipo), final, empate, abandono, expulsión, volver a jugar y entrada tardía como espectador. Las pruebas pgTAP simulan partidas enteras con dados reales y comprueban en cada turno que solo coloca quien toca.
- **Sala de espera**: el anfitrión elige la modalidad y quién juega en cada equipo o mira. No se puede empezar si los equipos no cuadran.
- **Partida**: los dos tableros con los dados apilados hacia el centro, las parejas en azul y los tríos en verde, los puntos por columna, el orden de turnos y la caja de espera. Quien mira ve los nombres de cada bando.
- **Resultado**: titular personal o de equipo, marcador, empate y victoria por abandono, con «Volver a jugar».
- **Extremo a extremo**: 1 contra 1 completa (ataque visto en los dos móviles, columna llena desactivada, recarga a media partida y volver a jugar), 2 contra 2 con un espectador comprobando quién puede colocar en cada turno, y 2 contra 2 con nombres de 14 a 360, 390 y 430 px.

### Qué no está hecho o no se ha podido verificar

- **No se ha jugado con personas ni en móviles reales.** Falta ver si el ritmo de turnos en 2 contra 2 se hace ágil y si los dados se leen bien de un vistazo.
- **Sin animaciones**, como pide el plan: el ataque quita los dados sin transición.

### Incidencias

- **La e2e de 1 contra 1 podía fallar en falso.** Exige ver un ataque, y con dados reales y la forma de jugar de la prueba, una partida de cada 67 no tenía ninguno. Se cambió cómo elige columna la prueba (0,07 %), sin tocar la aserción (DECISIONES 40).
- **Los dados se apilaban al revés** desde la 39.3; se corrigió en la 40.2 con una prueba.

### Qué revisar primero

1. **Una partida de 2 contra 2 de verdad**, para ver si se entiende de quién es el turno y si el orden alterno dentro del equipo resulta natural.
2. **Las pantallas sin maqueta**: la caja de espera con «Echar a…» si a quien le toca se le cae la conexión, y el resultado por abandono.
3. **Los textos de la partida** («Te ha salido un 5. Toca la columna donde lo quieres.», «Le toca a Marta. Decide dónde va el 3.») leídos en la mesa.
4. **Subir los cambios**: pull request de `feat/a-dados` a `develop` y `npx supabase db push` antes de publicar.

## El lobo: composición libre, bruja y asesino (fases 33 a 36)

Estado al cerrar `docs/PLAN-6.md` (issue #13), el 25 de octubre de 2026.

### Resumen

El anfitrión configura El lobo con libertad: de 0 lobos a todos menos uno, y cada rol especial (ahora también la vidente) activado o no. Solo se impide lo que no se puede jugar. Si la composición está desequilibrada, la sala lo avisa en naranja sin bloquear, y "Usar la recomendada" vuelve al reparto de siempre. Llegan dos roles: la **bruja**, con una poción de vida y otra de muerte de un solo uso en toda la partida, y el **asesino**, que juega solo, mata cada noche y gana si queda el último. Para los vivos, las muertes de la noche ya no dicen quién ha matado.

Todo está en la rama `feat/lobo-bruja-asesino`, que sale de `develop`, en un commit por tarea (las tareas que no se pueden separar van juntas y está anotado en `docs/DECISIONES.md`). No se ha subido la rama ni abierto la PR.

| Comprobación                               | Resultado                            |
| ------------------------------------------ | ------------------------------------ |
| `npm run check` (lint, tipos, unitarios)   | 781 tests en 67 archivos, sin avisos |
| `npm run test:db` tras `supabase db reset` | 1288 pruebas pgTAP en 53 archivos    |
| `npm run test:e2e`                         | 36 pruebas                           |
| `npm run build`                            | Sin avisos                           |

Dos migraciones nuevas, que se aplican con `npx supabase db push` como siempre. No traen contenido que revisar.

### Qué está hecho

- **Composición libre** en la base de datos y en la sala de espera, con los tres avisos de equilibrio del plan y el botón de la recomendada. La recomendada reparte lo mismo que antes; ahora nombra la vidente de forma explícita.
- **Bruja**: su acción (`luna_llena_witch_action`), la víctima provisional en directo solo para ella, el aviso privado del amanecer y las pociones que se gastan al resolver la noche, nunca dos veces. La de vida solo se gasta si salva a alguien de verdad.
- **Asesino**: mata con la acción de siempre, el protector lo frena, y mientras vive ni el pueblo ni los lobos ganan.
- **Noche** en el orden del plan: todas las víctimas mueren a la vez y después sus parejas, sin muertes duplicadas, y en orden al azar para que el anuncio no delate a nadie.
- **Privacidad**: ningún vivo recibe las pociones, la víctima provisional, el objetivo del asesino ni la causa real de una muerte nocturna; los muertos lo ven todo. Lo comprueban pgTAP en cada fase de dos partidas completas, con un detector de fugas que se ha visto saltar con la foto de la bruja, y una e2e que lee lo que recibe por la red un aldeano vivo.
- **Cartas** de la bruja y del asesino con las ilustraciones del plan (también en `/dev/componentes`), pantallas de noche, espectador, resultado, narración `win_killer` y "Cómo se juega".

### Incidencias

- **Next avisa de una vulnerabilidad en la versión instalada (16.4.0).** `next dev` y `next build` se paran una vez sí y otra no para recomendar actualizarla, y siguen al repetir el comando. No es de este trabajo y no se ha actualizado nada. Para las e2e se arrancó `next dev` a mano y Playwright lo reutilizó; el build pasó a la segunda. Conviene hacer la actualización aparte, en su propia rama.
- Una vuelta completa de las e2e falló una vez en la accesibilidad de "¿Quién es más probable…?", que no se ha tocado: se agotó el tiempo esperando la primera compilación de la pantalla de elegir juego. Pasó sola y en la vuelta completa siguiente.

### Qué revisar primero

1. **Las pantallas nuevas, que no tienen maqueta**: la noche de la bruja (víctima, botón de la poción de vida y lista para envenenar), su aviso al amanecer, la noche del asesino y el espectador con las causas reales y las pociones.
2. **El aviso de 4 lobos de 5**: se puede empezar y la partida acaba en el primer amanecer con victoria de los lobos, como manda el plan. Ver si el texto lo deja claro antes de pulsar "Empezar partida".
3. **Los textos de las cartas nuevas**, leídos en voz alta en la mesa, y "Ha muerto esta noche", que sustituye a "Devorado por los lobos" para los vivos.
4. **Los colores**: la píldora "Eres" de la bruja va en `lime` y la del asesino en `ground-soft`, porque la píldora no tiene los tonos de sus bloques (`field` y `ground`).

## Luna llena (fases 27 a 32)

Estado al cerrar `docs/PLAN-5.md`, el 11 de octubre de 2026.

### Resumen

Luna llena, el séptimo juego, está hecho de principio a fin: reparto con las siete cartas ilustradas, noche en la que todos tocan el móvil, amanecer, cazador, alcalde, debate, acusación, defensa con las últimas palabras del acusado, ahorcamiento, espectadores y resultado, con el anfitrión narrando desde una caja con el guion. Todas las fases (27 a 32) están cerradas y sus tareas marcadas en `docs/TAREAS.md`, en 32 commits en la rama `feat/luna-llena`, que sale de `develop` después de fusionar en ella las ramas de los planes 3 y 4 (PR #2). No se ha subido la rama.

El plan numeraba sus fases de la 14 a la 19 y hablaba del quinto juego porque se escribió contando con que `develop` acababa en la fase 13. Aquí son las fases 27 a 32 y es el séptimo juego (DECISIONES 27.3).

Verificación al cerrar, todo partiendo de cero, tres veces seguidas:

| Comprobación                               | Resultado, en las tres vueltas       |
| ------------------------------------------ | ------------------------------------ |
| `npm run check` (lint, tipos, unitarios)   | 750 tests en 67 archivos, sin avisos |
| `npm run test:db` tras `supabase db reset` | 1166 pruebas pgTAP en 51 archivos    |
| `npm run test:e2e`                         | 31 pruebas                           |
| `npm run build`                            | Sin avisos                           |

Una primera tanda de tres vueltas sacó un fallo intermitente en la prueba nueva de anchos: dependía del reparto al azar (si el aldeano de referencia era el anfitrión, el texto de su caja de narrador coincidía con la búsqueda; si el anfitrión era lobo, no se esperaba a que llegara la foto al nuevo narrador). Era de la prueba, no del juego; se arregló y pasó diez veces seguidas antes de repetir las tres vueltas de la tabla.

No se ha publicado nada. Las 8 migraciones nuevas se aplican con `npx supabase db push`, como siempre; Luna llena no trae contenido que revisar, solo tablas y funciones.

### Qué está hecho

- **Base de datos**: tablas `luna_state`, `luna_night_actions` y `luna_votes`, con RLS y sin políticas; las nueve funciones del plan (`luna_llena_start`, `_continue`, `_night_action`, `_close_night`, `_vote`, `_verdict`, `_close_vote`, `_hunter_shot`, `_skip_hunter`); abandono y expulsión en cada fase; la foto con la narración y la vista de espectador. Los cinco códigos de error nuevos llegan al cliente con su mensaje.
- **Pruebas de la base de datos**: 11 archivos pgTAP. Entre ellos, tres partidas completas jugadas solo con las funciones públicas (gana el pueblo, ganan los lobos y gana el bufón) que, en cada paso, comprueban que ningún vivo recibe nada de la lista prohibida del plan y que ninguna acción funciona fuera de su fase. Se comprobó que esa revisión detecta una fuga de verdad.
- **Aplicación**: la sala de espera con lobos, roles opcionales y la línea de composición; las siete ilustraciones y la carta del anexo (también en `/dev/componentes`); "Mantén para ver tu carta", que se oculta al soltar o a los cuatro segundos; una pantalla por fase; la caja del narrador; el selector con la portada del lobo y "Cómo se juega" en cuatro pasos.
- **Extremo a extremo**: seis jugadores hasta el primer amanecer; una partida completa con la composición de 6; otra de 9 con todos los opcionales, cazador incluido; recargar de noche; el narrador muerto que sigue avanzando; el secreto en la red de un aldeano; y 16 jugadores con nombres de 14 a 360, 390 y 430 px.

### Qué no está hecho o no se ha podido verificar

- **No se ha jugado con personas.** Todo está probado con navegadores automáticos; el ritmo de la partida, si el guion suena bien en voz alta y si el debate se hace largo solo se ve jugando.
- **Móviles reales**, como en las tandas anteriores: falta probar en iPhone, sobre todo el gesto de mantener pulsado para ver la carta.

### Decisiones que conviene conocer

Están todas en `docs/DECISIONES.md` (entradas 27.3 a 32.4 y la del 12 de octubre). Las que más afectan al juego:

- **Sin veredicto**, por decisión tuya tras revisar el juego: el más votado en la acusación dice sus últimas palabras y el narrador lo ahorca. Se quitó la segunda votación de condenar o salvar que pedía el plan.

- **La composición la ve solo el anfitrión** en la sala de espera; los demás la descubren en el reparto. Es la recomendada mientras no la cambie.
- **Narración compuesta**: cuando alguien muere de pena o se acaba de elegir alcalde, el narrador lee dos frases seguidas. El guion no tenía texto para quien se va de la sala y se añadió uno.
- **Abandono tras un juicio**: si alguien se va durante la ejecución, se sigue con la noche, para no repetir el juicio del día.
- **Volver a jugar** usa la misma composición; si ya no vale para los que quedan, la recomendada.
- **El nombre del rol en la carta** baja de tamaño hasta caber, con tope en 48 px, porque no hay token entre 48 y 68 px.

### Qué revisar primero

1. **El guion del narrador, leído en voz alta** (`src/lib/copy.ts`, `lunaLlena.script`). El tono es el del plan; lo que falta saber es si se lee con naturalidad y si las frases encadenadas ("Han muerto…" y después "… muere de pena") suenan bien.
2. **El equilibrio del reparto recomendado.** Con 6 jugadores hay un solo lobo y ningún opcional, y la partida puede acabar en una noche y un día. Con 16 hay tres lobos contra trece. Conviene jugar alguna partida de cada tamaño antes de tocar la tabla, que está repetida en `private.luna_recommended_config` y en `src/games/luna-llena/composition.ts`.
3. **Las pantallas sin maqueta**: noche, espera, amanecer, alcalde, debate, defensa, ejecución, cazador, espectador y resultado. Están hechas con los componentes de siempre; mira sobre todo si la noche parece igual para todos vista de reojo, que es la idea del juego.
4. **El gesto de la carta**: "Mantén para ver tu carta" en un móvil real, y si cuatro segundos son pocos o muchos.

## Mejoras tras probarla en grupo (fases 19 a 26)

Estado al cerrar `docs/PLAN-4.md`, el 11 de octubre de 2026.

### Resumen

Las ocho mejoras que Fran y su grupo pidieron tras jugar están hechas: escanear el QR desde el inicio, un botón "Salir" a la vista, "Cómo se juega" con ilustraciones, un final de partida que deja claro qué pasa y quién decide, tiempo para votar en El impostor, temáticas, 100 palabras nuevas y avatares de cachondeo. Todas las fases (19 a 26) están cerradas y sus tareas marcadas en `docs/TAREAS.md`, en 21 commits en la rama `feat/mejoras`, que sale de `feat/plan-3`, sin subir.

Verificación al cerrar, todo partiendo de cero:

| Comprobación                               | Resultado                            |
| ------------------------------------------ | ------------------------------------ |
| `npm run check` (lint, tipos, unitarios)   | 613 tests en 54 archivos, sin avisos |
| `npm run test:db` tras `supabase db reset` | 855 pruebas pgTAP en 40 archivos     |
| `npm run test:e2e`                         | 24 pruebas                           |
| `npm run build`                            | Sin avisos                           |

No se ha publicado nada. Las 4 migraciones nuevas se aplican con `npx supabase db push`, como siempre.

### Qué está hecho

- **Escanear el QR** desde el inicio, con la cámara trasera y `jsqr` (la única dependencia nueva, justificada en 19.2). Sin permiso o sin cámara, lo explica y deja escribir el código.
- **Salir** con un botón con texto en la cabecera de la sala y de todas las partidas; la píldora solo informa.
- **Fin de partida**: en El impostor, "Siguiente ronda" y "Ronda 2 de la partida" dejan claro que sigue la misma; al terminar cualquier juego, "Fin de la partida", "Cambiar de juego" tan visible como "Volver a jugar", y los demás leen quién decide.
- **Tiempo para votar** en El impostor (sin tiempo, 30, 60 o 90 s): cuenta atrás con la hora del servidor y cierre automático aunque el móvil del anfitrión esté bloqueado; la base de datos impide cerrar antes de tiempo a quien no es anfitrión.
- **Temáticas**: el anfitrión elige una, varias o ninguna (todas); la lista sale de la base de datos.
- **Palabras**: Fútbol, Historia, Videojuegos, Ciencia y Geografía, 20 cada una.
- **Cómo se juega**: tres pasos ilustrados por juego, para todos los de la sala.
- **Avatares**: 12 ilustraciones en el estilo de la app, elegibles al poner el nombre y desde tu ficha en la sala.

### Qué no está hecho o no se ha podido verificar

- **El escáner no se ha probado con un móvil y un QR de verdad.** Se comprobó que `jsqr` lee el QR que dibuja la app y que en Chrome con una cámara simulada el vídeo arranca y escanea.
- **Las ilustraciones (avatares y pasos) son criterio mío**, revisadas con capturas a 36 y 80 px.
- **`CLAUDE.md` no nombra todavía `docs/MEJORAS.md` ni `docs/PLAN-4.md`**: no se toca sin permiso de Fran.

### Incidencias

- **Un fallo mío, corregido antes del commit**: la cuenta atrás de una votación (en 0) se arrastraba a la siguiente, y el móvil del anfitrión cerraba la segunda votación de un empate nada más abrirla. Hay una prueba que lo cubre y que falla con la versión antigua (23.2).
- **Una prueba propia intermitente** de las temáticas (22.2) se corrigió en la 23.3: el código estaba bien, la prueba no.
- **Un desborde que ya existía**: a 360 px el titular "La Previa" del inicio se salía 14 px. Se baja un tamaño por debajo de 390 px, con un punto de corte nuevo en `globals.css` (26.1).

### Decisiones que conviene conocer

- **El temporizador y los avatares con imagen** estaban en "Fuera de alcance"; entran porque los pidió Fran (19.2). Subir fotos sigue fuera.
- **Se elige y se confirma** el tiempo, las temáticas y el avatar con controles normales; el cierre automático no enseña errores porque lo normal es que otro móvil se adelante.
- **Lo elegido en la sala de espera** (temáticas, tiempo) vive en el móvil del anfitrión; al recargar vuelve a lo de por defecto. El tiempo de "Volver a jugar" sale de la partida.
- **Pruebas existentes modificadas**, todas justificadas en su tarea: las que tocaban la píldora como botón (20.1), "Seguir hablando" (20.2), "decide si se vuelve a jugar" (20.3), la firma de `startGame` (22.3 y 23.2), el recuento de palabras (22.1), las fixtures con `avatar` (25.1) y el objeto de participantes de El impostor (25.2).

### Qué revisar primero

1. **El escáner con móviles de verdad**, Android e iPhone, apuntando al QR de "Mostrar QR".
2. **Los avatares y las ilustraciones de "Cómo se juega"**: `/dev/componentes` en local enseña la galería entera.
3. **Las 100 palabras nuevas** en `docs/PALABRAS.md`.
4. **Una partida de El impostor con 30 segundos** para ver si el tiempo os encaja.
5. **Subir los cambios**: pull request de `feat/plan-3` y después de `feat/mejoras` a `develop`, y `npx supabase db push` antes de publicar.

## Tercera tanda: ¿Qué prefieres? y Palabras prohibidas (fases 14 a 18)

Estado al cerrar `docs/PLAN-3.md`, el 11 de octubre de 2026.

### Resumen

La Previa tiene ya los seis juegos: a los cuatro anteriores se suman **¿Qué prefieres?** y **Palabras prohibidas**, elegibles en el selector (que ya no tiene sección "Próximamente") y jugables uno detrás de otro en la misma sala. Todas las fases (14 a 18) están cerradas y sus tareas marcadas en `docs/TAREAS.md`, en 27 commits en la rama `feat/plan-3`, sin subir.

Verificación al cerrar, todo partiendo de cero:

| Comprobación                               | Resultado                                                        |
| ------------------------------------------ | ---------------------------------------------------------------- |
| `npm run check` (lint, tipos, unitarios)   | 535 tests en 50 archivos, sin avisos                             |
| `npm run test:db` tras `supabase db reset` | 811 pruebas pgTAP en 36 archivos                                 |
| `npm run test:e2e`                         | 19 pruebas; las tres baterías pasaron tres veces seguidas (17.4) |
| `npm run build`                            | Sin avisos                                                       |

No se ha publicado nada: ni push, ni pull request, ni Supabase, ni Vercel. Las 8 migraciones nuevas se aplican con el mismo `npx supabase db push` de `docs/DESPLIEGUE.md` y no piden ningún paso más.

### Qué está hecho

- **Base de datos** (8 migraciones nuevas): `prompts.text_b` para la opción B, tabla `taboo_cards` con RLS, sin políticas y con un `check` que exige cinco prohibidas distintas entre sí y de la palabra, y `game_rounds.card_id`; acciones de los dos juegos con su prefijo; 120 dilemas y 150 tarjetas.
- **Reglas**: en ¿Qué prefieres? puntúa la mayoría y con empate o sin elecciones nadie; en Palabras prohibidas el turno de describir rota, vigila el siguiente prefiriendo a los conectados, acertar da un punto a quien acierta y otro a quien describe, y si se va quien describe la ronda se repite sin contar. Lo común de los juegos por rondas sigue en `private`, ampliado con un caso por juego; el turno y quien vigila comparten auxiliares con Una sola pista.
- **Secreto**, probado en pgTAP recorriendo la foto entera y en Playwright mirando la red: antes del reparto nadie ve qué ha elegido otro ni cuántos van con cada opción; quien adivina no recibe la palabra ni las prohibidas hasta la revelación.
- **Cliente**: `src/games/que-prefieres` y `src/games/palabras-prohibidas`, cada uno con su `viewFor`, sus pantallas y sus pruebas; la foto es una unión validada con zod por `game.type`.
- **Interfaz**: pantallas hechas solo con componentes y tokens existentes, con acento `orange` y la tarjeta oscura con sombra `tomato`. Sin desbordes a 360, 390 y 430 px con 16 jugadores, nombres de 14 caracteres y los dilemas y tarjetas más largos.
- **Accesibilidad**: un encabezado por pantalla, objetivos táctiles de 44 px y uso con teclado, con su prueba e2e.
- **Documentación**: `README.md`, `docs/DESPLIEGUE.md`, `docs/PREGUNTAS.md` (dilemas), `docs/TARJETAS.md` y las decisiones en `docs/DECISIONES.md`.

### Qué no está hecho o no se ha podido verificar

- **Las pantallas nuevas no tenían maqueta.** Están hechas con los componentes de los otros juegos y comprobadas con capturas, pero el aspecto es criterio mío.
- **No se ha probado en móviles reales** ni en Safari.
- **GitHub Actions** sigue sin ejecutarse en GitHub: no he hecho push.

### Incidencias

- **Docker estaba parado** al empezar; se arrancó a mano, como en las tandas anteriores.
- **Una prueba existente de El impostor falló una vez** (`09_game_state`, el orden de entrada de los jugadores) y pasó en las cuatro repeticiones siguientes y en las tres pasadas finales. El orden sale de `clock_timestamp()` y solo puede invertirse si el reloj del contenedor retrocede, lo que encaja con Docker recién arrancado en Windows. No la causa este cambio y no se ha tocado.
- **La verificación triple se cortó una vez por falta de memoria** al lanzarla en segundo plano. Se repitió en primer plano, una batería detrás de otra, y pasaron las tres veces.
- **El aviso de rsc decía que la sincronización de conocimiento estaba activa.** No lo está: el interruptor `.rsc/.no-knowledge-sync` sigue puesto y el script lo respeta, así que no ha subido nada.

### Decisiones que conviene conocer

Todas están en `docs/DECISIONES.md`. Las que más afectan al juego:

- **Elegir y confirmar.** En ¿Qué prefieres? y al marcar quién acierta en Palabras prohibidas se toca y luego se confirma, porque no se puede deshacer.
- **Quien vigila se calcula en cada acción**, así que si se desconecta vigila otro, que pasa a ver la tarjeta. Así una ronda nunca se atasca: aunque quien describe desaparezca, quien vigila puede cerrarla con "¡Prohibida!".
- **En Palabras prohibidas no se echa a nadie a media ronda**: ninguna ronda espera a todos, así que no hay lista de quién falta.
- **Pruebas existentes modificadas**: la del selector (ahora seis juegos y sin "Próximamente"), la de entrar tarde en `Room` (un caso por juego nuevo), la e2e de teclado de la 7.1 (más pulsaciones de Tab porque hay más juegos) y la sesión larga (dos juegos más). Justificadas en 15.6, 15.7, 15.8 y 17.4.

### Qué revisar primero

1. **Los dilemas y las tarjetas**: `docs/PREGUNTAS.md` (sección ¿Qué prefieres?) y `docs/TARJETAS.md`. Los he escrito yo; quita o cambia los que no encajen con una migración nueva.
2. **El aspecto de las pantallas nuevas**: el dilema y el reparto de ¿Qué prefieres?, y las tres pantallas de Palabras prohibidas (describir, vigilar y adivinar) y su revelación. Lo más rápido es una partida de cada en local con tres o cuatro ventanas.
3. **Una partida real** de Palabras prohibidas con el grupo, que es el que más depende de quién describe y quién vigila.
4. **Subir los cambios** cuando quieras: pull request de `feat/plan-3` a `develop` y, al publicar, `npx supabase db push` antes del despliegue.

## Segunda tanda: tres juegos nuevos (fases 8 a 13)

Estado al cerrar `docs/PLAN-2.md`, el 10 de octubre de 2026.

### Resumen

La Previa tiene ya los cuatro juegos de `docs/JUEGOS.md`: El impostor, **¿Quién es más probable que…?**, **¿Quién lo dijo?** y **Una sola pista**, elegibles desde el selector y jugables uno detrás de otro en la misma sala. Todas las fases (8 a 13) están cerradas y sus tareas marcadas en `docs/TAREAS.md`, en 38 commits sin subir.

Verificación al cerrar, todo partiendo de cero:

| Comprobación                               | Resultado                                                        |
| ------------------------------------------ | ---------------------------------------------------------------- |
| `npm run check` (lint, tipos, unitarios)   | 472 tests en 44 archivos, sin avisos                             |
| `npm run test:db` tras `supabase db reset` | 633 pruebas pgTAP en 26 archivos                                 |
| `npm run test:e2e`                         | 15 pruebas; las tres baterías pasaron tres veces seguidas (12.6) |
| `npm run build`                            | Sin avisos                                                       |

No se ha publicado nada: ni push (ahora sí hay remoto `origin`, pero no lo he usado), ni Supabase ni Vercel. Las 14 migraciones nuevas se aplican con el mismo `npx supabase db push` de `docs/DESPLIEGUE.md`.

### Qué está hecho

- **Base de datos** (14 migraciones nuevas): tablas `prompts`, `game_rounds` y `answers` con RLS y sin políticas; acciones de los tres juegos con su prefijo; lo común de los juegos por rondas en `private` (abrir ronda, avanzar cuando ya no falta nadie, abandonos, final con menos de 3, parte común de la foto); 150 preguntas de `probable` y 80 de `quien_lo_dijo`.
- **Reglas de juego por rondas**: avance automático, el anfitrión puede forzar, quien llega tarde entra en la ronda siguiente, quien se va deja de contar y la partida termina con menos de 3. Ninguna pregunta ni palabra se repite en la sala mientras queden otras.
- **Secreto**, probado en pgTAP recorriendo la foto entera y en Playwright mirando la red: nadie ve votos ajenos antes del recuento; nadie sabe de quién es la respuesta elegida antes de la revelación (ni siquiera deduciendo quién falta por votar); el adivino no recibe la palabra hasta el final ni las pistas hasta que se enseñan, y entonces solo las vivas, sin autor.
- **Cliente**: una carpeta por juego (`src/games/…`) con su `viewFor`, sus pantallas y sus pruebas, y `src/games/rounds` con lo que comparten los juegos por rondas. La foto es una unión validada con zod por `game.type`.
- **Interfaz**: selector con cuatro juegos y dos "Próximamente", selector de rondas, botón de empezar que explica por qué no se puede con menos de 3, y pantallas nuevas hechas solo con los componentes y tokens existentes. Sin desbordes a 360, 390 y 430 px con 16 jugadores, nombres de 14 caracteres, respuestas de 80 y pistas de 20.
- **Accesibilidad**: un encabezado por pantalla, objetivos táctiles de 44 px, campos con etiqueta y uso con teclado, con su prueba e2e.
- **Documentación**: `README.md`, `docs/DESPLIEGUE.md`, `docs/PREGUNTAS.md` y las decisiones en `docs/DECISIONES.md`.

### Qué no está hecho o no se ha podido verificar

- **Las pantallas nuevas no tenían maqueta.** Están hechas con los componentes de El impostor y comprobadas con capturas, pero el aspecto es criterio mío.
- **No se ha probado en móviles reales** ni en Safari, igual que en la primera versión.
- **GitHub Actions** sigue sin haberse ejecutado en GitHub: no he hecho push.

### Incidencias

- **Docker se paró varias veces**, también a mitad de sesión. El síntoma en la app es "No hemos podido identificarte". Se arregla abriendo Docker Desktop, `npx supabase start` y, si hace falta, `npx supabase db reset`.

### Decisiones que conviene conocer

Todas están en `docs/DECISIONES.md`. Las que más afectan al juego:

- **¿Quién lo dijo?** no enseña quién falta por votar, solo el contador: si no, el último en votar sabría quién es el autor. `docs/JUEGOS.md` pedía las fichas; es la única desviación de lo pedido por motivo de secreto.
- **Quien se va a media votación** pierde su voto y los votos que había recibido se borran: quien le votó vuelve a votar.
- **Quien se va y vuelve a la sala** juega desde la ronda siguiente con sus puntos.
- **Una sola pista**: el adivino rota (el que menos veces ha adivinado, por orden de entrada) y el árbitro se calcula en cada acción, prefiriendo a los conectados. Si se va el adivino, la ronda se repite con otro y no cuenta. La comparación de pistas conserva la ñ.
- **El anfitrión o el árbitro cierran una fase después de hacer su parte** (votar o dar pista), como ya pasaba en El impostor.
- **Una ronda de ¿Quién lo dijo? sin respuestas** se salta pero cuenta para el total, para que la partida siempre termine.
- **Pruebas existentes modificadas**: una de secreto de El impostor (ignora la clave `type`, que ahora siempre vale `impostor`) y la del selector de juegos, que daba por hecho un solo juego. Justificadas en 8.6 y 9.7.

### Qué revisar primero

1. **`docs/PREGUNTAS.md`**: las 230 preguntas las he escrito yo. Revisa el tono y quita las que no encajen en tu grupo con una migración que las desactive.
2. **El aspecto de las pantallas nuevas**: ¿Quién es más probable que…? (recuento y clasificación), ¿Quién lo dijo? (respuesta anónima y revelación) y Una sola pista (revisión de pistas, pantalla del adivino y marcador). Lo más rápido es una partida de cada en local con tres ventanas.
3. **Una partida real** con el grupo y móviles de verdad, sobre todo de Una sola pista, que es el que más depende de quién arbitra.
4. **Subir los cambios** cuando quieras: `git push` y, al publicar, `npx supabase db push` antes del despliegue.

## Primera versión (fases 0 a 7)

Estado de La Previa al cerrar el plan (`docs/PLAN.md`), el 9 de octubre de 2026.

### Resumen

La primera versión está completa: salas y El impostor, de crear la sala a volver a jugar, con todas las pantallas de la referencia y las variantes que no estaban dibujadas. Todas las fases del plan (0 a 7) están cerradas y todas sus tareas marcadas en `docs/TAREAS.md`.

Verificación al cerrar, todo partiendo de cero:

| Comprobación                               | Resultado                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| `npm run check` (lint, tipos, unitarios)   | 340 tests, sin avisos                                                  |
| `npm run test:db` tras `supabase db reset` | 291 pruebas pgTAP en 10 archivos                                       |
| `npm run test:e2e`                         | 8 pruebas; la batería de la fase 6 pasó tres veces seguidas sin fallos |
| `npm run build`                            | Sin avisos                                                             |

No se ha publicado nada: ni push (no hay remoto `origin`), ni Supabase ni Vercel. Eso lo haces tú con `docs/DESPLIEGUE.md`.

### Qué está hecho

- **Base de datos** (9 migraciones): esquema con RLS en todas las tablas, una sola política (leer tu propia sala, para Realtime), funciones RPC con las comprobaciones de `CLAUDE.md`, reglas completas de El impostor, abandono y expulsión en las cuatro fases y 200 palabras.
- **Secreto**: la foto del estado solo lleva lo que cada jugador puede ver. Probado en pgTAP recorriendo la foto entera en cada fase y en Playwright inspeccionando toda la red y el almacenamiento del navegador. Ambas pruebas se validaron filtrando la palabra a propósito: fallan.
- **Sincronización** pensada para fiestas: Realtime, sondeo cada 10 s, reintentos rápidos tras un corte, vuelta a primer plano, aviso de sin conexión sin bloquear la pantalla, reconexión sin volver a pedir el nombre y pantalla siempre encendida.
- **Interfaz**: las 14 pantallas, el sistema Verbena como tokens de Tailwind, todos los textos en un módulo, y sin desbordes a 360, 390 y 430 px. Las 200 palabras caben sin partirse en esos tres anchos (tamaño medido en el navegador, no estimado).
- **Accesibilidad**: encabezado por pantalla, foco visible, uso completo con teclado, objetivos táctiles de 44 px o más, contraste AA de toda la paleta y respeto de `prefers-reduced-motion`, todo con pruebas.
- **Documentación**: `README.md`, `docs/DESPLIEGUE.md`, `docs/PALABRAS.md` y `docs/DECISIONES.md`, y un flujo de GitHub Actions con `check` y `test:db`.

### Qué no está hecho o no se ha podido verificar

- **GitHub Actions no se ha ejecutado en GitHub**, porque no hay remoto. Sus pasos de base de datos se reprodujeron en local con un Postgres vacío y pasan; el primer push dirá si el entorno de GitHub da alguna sorpresa.
- **No se ha probado en móviles reales**, solo en Chrome de escritorio con vista y tacto de móvil. En particular, falta probar en iPhone (Safari): la hoja de compartir, el Wake Lock, que Safari soporta desde la versión 16.4, y el comportamiento al bloquear el móvil.
- Lo que `docs/CONTEXTO.md` deja fuera de la primera versión sigue fuera: más juegos, limpieza de salas abandonadas, aviso para evitar la pausa del plan gratuito, etc.

### Bloqueos que hubo

- **Docker no estaba instalado** al empezar la fase 2. Lo instalaste y se resolvió.
- **Docker Desktop se para** entre sesiones. Si fallan `test:db` o `test:e2e`, lo primero es comprobar que está abierto.

### Decisiones que conviene conocer

Están todas en `docs/DECISIONES.md`. Las que más afectan al uso:

- **Expulsar**: el anfitrión toca la ficha del jugador y confirma. En partida solo se puede echar a desconectados, y se hace desde la espera de votos.
- **El anfitrión siempre puede avanzar la partida**, aunque esté eliminado o le haya tocado ser anfitrión habiendo llegado tarde.
- **Volver a jugar** con gente de menos lleva a la sala de espera para ajustar los impostores.
- **Textos neutros en género**: "Sin conexión" en vez de "Desconectada"; "no puedes votar por ti".
- **Versiones fijadas**: TypeScript 6.0 y ESLint 9, por compatibilidad con typescript-eslint y los plugins de Next.
- **Un commit para las tareas 5.1 a 5.5**, en vez de uno por tarea, porque comparten el contenedor de pantallas.

### Qué revisar primero

1. **La lista de palabras** (`docs/PALABRAS.md`). La escribí yo. Revisa que todas se entiendan en tu grupo y que no haya ninguna demasiado fácil o rara; para quitar alguna, crea una migración que la desactive.
2. **Una partida real con el grupo**, en vuestros móviles, sobre todo con alguno con iPhone.
3. **El límite de inicios anónimos** en Supabase al publicar (`docs/DESPLIEGUE.md`, paso 1.3): con todos en la misma wifi, el valor por defecto de 30 por hora puede quedarse corto.
4. **Los textos** de `src/lib/copy.ts` que no venían en la referencia: estados de espera ("Fran cerrará la votación"…), errores y diálogos.
