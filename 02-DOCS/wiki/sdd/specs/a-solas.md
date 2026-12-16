---
type: spec
title: Spec — A solas (sudoku y solitario)
description: Qué es la sección de juegos en solitario, en qué se distingue de las salas y cómo se comportan el sudoku y el solitario de baraja española.
tags: [sdd, spec]
timestamp: 2026-12-16T12:00:00Z
topic: sdd
slug: a-solas
status: draft
---

# Spec — A solas (sudoku y solitario)

> Slug: `a-solas` · Estado: borrador, pendiente de la aprobación de Fran · Creada: 2026-12-16
> Hereda: [constitution](../constitution.md), que sigue en borrador y sin ratificar. Mandan `CLAUDE.md` y `docs/CONTEXTO.md`.
> Maqueta jugable: [`docs/maqueta-a-solas.html`](../../../../docs/maqueta-a-solas.html)

## Problem & why

La Previa solo sirve cuando hay gente. Quien la abre solo, o mientras espera a que lleguen los demás, no puede hacer nada: todo pasa por una sala y hacen falta varias personas. Fran quiere juegos para una persona, separados de los de grupo.

## Cost of not building it

Poco para la fiesta: los juegos de grupo siguen igual. Se pierde el uso entre fiestas y una pieza distinta para el portfolio. No hay datos de uso que midan la demanda.

## The cheapest alternative

Usar cualquier app de sudoku o solitario, que ya existen y son gratis. No basta porque el objetivo es que estén dentro de La Previa y con su aspecto. La versión reducida sería sacar solo el sudoku; se descarta porque Fran ha pedido los dos.

## Goals

- Se puede jugar una partida completa sin crear sala, sin código, sin nombre y sin nadie más.
- Nadie confunde la sección individual con los juegos de grupo.
- Cerrar el navegador o recibir una llamada no hace perder la partida.

## Non-goals / out of scope

- Cronómetro, marcas, estadísticas, rachas, reto diario y clasificaciones.
- Guardar la partida en una cuenta o pasarla a otro móvil.
- Pistas que digan la siguiente jugada.
- Otros solitarios u otros tamaños de sudoku.
- Instalar la aplicación o abrirla por primera vez sin conexión.
- Cambios en las salas y en los juegos de grupo.

## Users & context

Una persona con su móvil, a ratos sueltos y muchas veces con una mano. Conoce el solitario clásico de ordenador, pero no necesariamente su versión con baraja española.

## Behaviour

### La sección

- El inicio añade un botón negro, «Juega a solas», arriba a la derecha. Se ve sin desplazarse. El resto del inicio no cambia.
- La sección se llama «A solas». «Solitario» queda solo para el juego de cartas.
- Muestra los dos juegos con su portada. Si hay una partida a medias, lo dice y al tocarla se sigue donde estaba.
- Cada juego tiene su mesa: celeste el sudoku, verde el solitario. El amarillo se queda para el inicio, la sección y las salas.
- Cada juego guarda una sola partida a medias, en ese móvil. Empezar otra pide confirmación, porque borra la anterior.
- Entrar y jugar no crea identidad ni sala, y no pide nada a la base de datos. Con la página ya cargada, quedarse sin conexión no interrumpe la partida.
- Si lo guardado no se puede leer, se empieza de cero sin enseñar ningún error. Si el navegador no deja guardar, se juega igual.

### Sudoku

- Tres niveles: fácil (unos 42 números puestos), medio (unos 33) y difícil (entre 26 y 30).
- Todo sudoku tiene una única solución. Fácil y medio salen mirando qué número es el único posible. Difícil necesita algo más.
- Se toca una casilla y luego un número. Se iluminan su fila, su columna, su cuadro y los números iguales.
- Los números puestos no se pueden cambiar y se distinguen por el grosor.
- Cada tecla dice cuántos faltan de ese número y se apaga al llegar a nueve.
- «Notas» apunta números pequeños. Al colocar un número, desaparece de las notas de su fila, su columna y su cuadro.
- Un número repetido se marca en rojo al momento. Un error que no repite número solo se ve al pulsar «Comprobar».
- «Deshacer» no tiene límite dentro de la partida.
- Al completar la última casilla bien, sale el resultado. Si está lleno y hay un error, se avisa.

### Solitario

- Es el solitario clásico de siete columnas con 40 cartas: oros, copas, espadas y bastos, del 1 al 7, sota, caballo y rey.
- Reparto: de una a siete cartas por columna, solo la última a la vista. Quedan 12 en el mazo.
- Arriba, cada palo sube del as al rey. En las columnas se baja de uno en uno y **cambiando de palo**. Sobre la sota va el siete. En una columna vacía solo entra un rey, solo o con las cartas que lleve debajo.
- Del mazo se saca una carta cada vez y se puede pasar sin límite.
- Tocar una carta la mueve si solo hay un sitio. Si hay varios, se marcan y se elige. Si no hay ninguno, tiembla. También se puede arrastrar.
- Una carta de arriba puede volver a una columna.
- «Deshacer» no tiene límite dentro de la partida.
- Sin cartas tapadas, la partida está ganada y aparece «Terminar», que sube el resto.
- Si no queda ninguna jugada que haga avanzar, se avisa y se ofrece deshacer o repartir otra.
- Las cartas llevan la pinta tradicional: cortes en el borde de arriba, ninguno en oros, uno en copas, dos en espadas y tres en bastos. El palo no depende solo del color.

### Los dos juegos

- «?» abre «Cómo se juega» sin perder la partida.
- El final usa la tarjeta torcida y el sello de los demás juegos.
- Con movimiento reducido no se anima nada.

## Acceptance criteria

- Dado un móvil de 360 × 640, cuando se abre el inicio, entonces «Juega a solas» se ve entero sin desplazarse.
- Dado un navegador sin datos, cuando se juega una partida de cada juego, entonces no sale ninguna petición a la base de datos ni se crea una identidad.
- Dada una partida empezada, cuando se recarga la página, entonces «A solas» la muestra «A medias» y al abrirla todo está igual, incluidas las notas.
- Dada una partida empezada y la página cargada, cuando se corta la conexión, entonces se puede seguir hasta el final.
- Dados datos guardados corruptos, cuando se abre el juego, entonces se puede empezar una partida y no se ve ningún error.
- Dados 200 sudokus por nivel, entonces todos tienen una sola solución, todos los fáciles y medios salen sin adivinar y ningún difícil sale solo con números únicos.
- Dada una casilla con un número puesto, cuando se pulsa otro número, entonces no cambia y se explica por qué.
- Dado un 5 en una fila, cuando se coloca otro 5 en ella, entonces los dos se marcan en rojo.
- Dado un número equivocado que no se repite, entonces no se marca hasta pulsar «Comprobar».
- Dado un siete de copas descubierto, entonces admite un seis de oros, espadas o bastos y rechaza el de copas.
- Dada una sota descubierta, entonces admite un siete de otro palo.
- Dada una columna vacía, entonces solo admite un rey.
- Dada una carta con dos destinos, cuando se toca, entonces se marcan los dos y no se mueve hasta elegir.
- Dada una partida sin cartas tapadas, cuando se pulsa «Terminar», entonces acaba ganada.
- Dada una posición sin jugadas que avancen, entonces aparece el aviso.
- Dados 360, 390 y 430 px de ancho, entonces ninguna pantalla se desborda en horizontal.
- Dado un usuario de teclado o lector de pantalla, entonces puede completar ambos juegos sin arrastrar.
- Las pruebas de los juegos de grupo pasan sin tocarlas.

## Points to clarify

- **pregunta abierta** — ¿Se permite que las reglas de estos dos juegos vivan en el móvil? `CLAUDE.md` prohíbe la lógica de juego en el cliente y exige que todo pase por la base de datos. Esa regla evita trampas entre jugadores, y aquí no hay a quién hacérselas. *Recomendación:* excepción limitada a «A solas». `CLAUDE.md` solo lo cambia Fran.
- **suposición tomada** — Siete columnas y «cambiando de palo». *Base:* en una simulación de 400 repartos, al menos el 96,5 % tenía solución y en ninguno se demostró que no la hubiera. Alternando oros y copas con espadas y bastos solo se confirmó en el 70,5 %. *Riesgo:* si Fran juega en casa con otra regla, cambian los criterios del solitario.
- **suposición tomada** — No se promete que todo reparto salga. *Base:* el dato anterior. *Riesgo:* alguna partida puede ser imposible.
- **suposición tomada** — Los errores del sudoku solo se enseñan al pedirlo. *Base:* marcarlos al momento permite resolverlo probando. *Riesgo:* a quien empieza le puede faltar ayuda.
- **suposición tomada** — Las casillas del sudoku miden unos 37 px a 360 de ancho, por debajo de los 44 que pide `CLAUDE.md`. *Base:* nueve casillas de 44 px no caben. Las cartas sí tienen 44 de ancho, pero tapadas en parte enseñan menos alto. *Riesgo:* toques equivocados; «Deshacer» lo arregla. Se anotará en `docs/DECISIONES.md`.
- **suposición tomada** — Las cartas y las líneas del sudoku usan bordes más finos que los 3 px habituales, y mover una carta añade un movimiento a los seis existentes. *Base:* a ese tamaño, 3 px se comen el dibujo. *Riesgo:* habrá que ampliar el sistema visual con esos valores.
- **decisión diferida** — Cronómetro y mejor marca. Hoy los excluye `docs/CONTEXTO.md`.
- **decisión diferida** — Más juegos individuales.
