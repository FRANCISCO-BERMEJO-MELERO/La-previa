import { afterEach, describe, expect, it, vi } from 'vitest';
import { lobbySnapshot } from '@/test/fixtures';
import {
  backToLobby,
  castVote,
  closeVoting,
  continueGame,
  createRoom,
  getRoomState,
  impostorCategories,
  joinRoom,
  kickPlayer,
  leaveRoom,
  openVoting,
  probableClose,
  probableNext,
  cuelaAnswer,
  cuelaCloseVoting,
  cuelaCloseWriting,
  cuelaNext,
  cuelaStart,
  cuelaVote,
  probableStart,
  probableVote,
  lunaLlenaCloseNight,
  lunaLlenaCloseVote,
  lunaLlenaContinue,
  lunaLlenaHunterShot,
  lunaLlenaNightAction,
  lunaLlenaSkipHunter,
  lunaLlenaStart,
  lunaLlenaVote,
  lunaLlenaWitchAction,
  palabrasProhibidasForbidden,
  palabrasProhibidasGuessed,
  palabrasProhibidasNext,
  palabrasProhibidasPass,
  palabrasProhibidasStart,
  quePrefieresChoose,
  quePrefieresClose,
  quePrefieresNext,
  quePrefieresStart,
  quienLoDijoAnswer,
  quienLoDijoCloseVoting,
  quienLoDijoCloseWriting,
  quienLoDijoNext,
  quienLoDijoStart,
  quienLoDijoVote,
  unaPistaClue,
  unaPistaCloseWriting,
  unaPistaMark,
  unaPistaNext,
  unaPistaShowClues,
  unaPistaStart,
  unaPistaToggleClue,
  setAvatar,
  setGame,
  startGame,
  toActionError,
  type ActionDeps,
} from './actions';

function deps(response: { data: unknown; error: { message: string } | null }) {
  const rpc = vi.fn<ActionDeps['rpc']>(() => Promise.resolve(response));
  const ensureSession = vi.fn(() => Promise.resolve('u1'));
  const renewSession = vi.fn(() => Promise.resolve('u2'));
  return { rpc, ensureSession, renewSession };
}

const orphanSessionError = {
  message:
    'insert or update on table "room_players" violates foreign key constraint "room_players_user_id_fkey"',
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('acciones', () => {
  it('cada acción llama a su RPC con los argumentos de la base de datos', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await createRoom('Fran', d);
    await joinRoom('KTRM', 'Lucía', d);
    await getRoomState('sala', d);
    await setGame('sala', 'impostor', d);
    await kickPlayer('sala', 'u2', d);
    await startGame('sala', { impostorCount: 2, categories: [], voteSeconds: null }, d);
    await probableStart('sala', 10, d);
    await probableVote('sala', 'u2', d);
    await probableClose('sala', d);
    await probableNext('sala', d);
    await quienLoDijoStart('sala', 5, d);
    await quienLoDijoAnswer('sala', 'Volar', d);
    await quienLoDijoCloseWriting('sala', d);
    await quienLoDijoVote('sala', 'u3', d);
    await quienLoDijoCloseVoting('sala', d);
    await quienLoDijoNext('sala', d);
    await unaPistaStart('sala', 15, d);
    await unaPistaClue('sala', 'frío', d);
    await unaPistaCloseWriting('sala', d);
    await unaPistaToggleClue('sala', 'u2', d);
    await unaPistaShowClues('sala', d);
    await unaPistaMark('sala', 'pass', d);
    await unaPistaNext('sala', d);
    await quePrefieresStart('sala', 5, d);
    await quePrefieresChoose('sala', 'b', d);
    await quePrefieresClose('sala', d);
    await quePrefieresNext('sala', d);
    await palabrasProhibidasStart('sala', 10, d);
    await palabrasProhibidasGuessed('sala', 'u3', d);
    await palabrasProhibidasPass('sala', d);
    await palabrasProhibidasForbidden('sala', d);
    await palabrasProhibidasNext('sala', d);
    await openVoting('sala', d);
    await castVote('sala', 'u3', d);
    await closeVoting('sala', d);
    await continueGame('sala', d);
    await backToLobby('sala', d);
    expect(d.rpc.mock.calls).toEqual([
      ['create_room', { name: 'Fran' }],
      ['join_room', { code: 'KTRM', name: 'Lucía' }],
      ['get_room_state', { room_id: 'sala' }],
      ['set_game', { room_id: 'sala', game: 'impostor' }],
      ['kick_player', { room_id: 'sala', user_id: 'u2' }],
      ['start_game', { room_id: 'sala', impostor_count: 2 }],
      ['probable_start', { room_id: 'sala', rounds: 10 }],
      ['probable_vote', { room_id: 'sala', target_id: 'u2' }],
      ['probable_close', { room_id: 'sala' }],
      ['probable_next', { room_id: 'sala' }],
      ['quien_lo_dijo_start', { room_id: 'sala', rounds: 5 }],
      ['quien_lo_dijo_answer', { room_id: 'sala', text: 'Volar' }],
      ['quien_lo_dijo_close_writing', { room_id: 'sala' }],
      ['quien_lo_dijo_vote', { room_id: 'sala', target_id: 'u3' }],
      ['quien_lo_dijo_close_voting', { room_id: 'sala' }],
      ['quien_lo_dijo_next', { room_id: 'sala' }],
      ['una_pista_start', { room_id: 'sala', rounds: 15 }],
      ['una_pista_clue', { room_id: 'sala', text: 'frío' }],
      ['una_pista_close_writing', { room_id: 'sala' }],
      ['una_pista_toggle_clue', { room_id: 'sala', user_id: 'u2' }],
      ['una_pista_show_clues', { room_id: 'sala' }],
      ['una_pista_mark', { room_id: 'sala', result: 'pass' }],
      ['una_pista_next', { room_id: 'sala' }],
      ['que_prefieres_start', { room_id: 'sala', rounds: 5 }],
      ['que_prefieres_choose', { room_id: 'sala', option: 'b' }],
      ['que_prefieres_close', { room_id: 'sala' }],
      ['que_prefieres_next', { room_id: 'sala' }],
      ['palabras_prohibidas_start', { room_id: 'sala', rounds: 10 }],
      ['palabras_prohibidas_guessed', { room_id: 'sala', user_id: 'u3' }],
      ['palabras_prohibidas_pass', { room_id: 'sala' }],
      ['palabras_prohibidas_forbidden', { room_id: 'sala' }],
      ['palabras_prohibidas_next', { room_id: 'sala' }],
      ['open_voting', { room_id: 'sala' }],
      ['cast_vote', { room_id: 'sala', target_id: 'u3' }],
      ['close_voting', { room_id: 'sala' }],
      ['continue_game', { room_id: 'sala' }],
      ['back_to_lobby', { room_id: 'sala' }],
    ]);
  });

  it('cada acción de Cuela la mentira llama a su RPC con sus argumentos', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await cuelaStart('sala', 5, d);
    await cuelaAnswer('sala', 'Para medir la lluvia', d);
    await cuelaCloseWriting('sala', d);
    await cuelaVote('sala', 'o1', d);
    await cuelaCloseVoting('sala', d);
    await cuelaNext('sala', d);
    expect(d.rpc.mock.calls).toEqual([
      ['cuela_start', { room_id: 'sala', rounds: 5 }],
      ['cuela_answer', { room_id: 'sala', text: 'Para medir la lluvia' }],
      ['cuela_close_writing', { room_id: 'sala' }],
      ['cuela_vote', { room_id: 'sala', option_id: 'o1' }],
      ['cuela_close_voting', { room_id: 'sala' }],
      ['cuela_next', { room_id: 'sala' }],
    ]);
  });

  it('cada acción de Luna llena llama a su RPC con sus argumentos', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await lunaLlenaStart('sala', null, d);
    await lunaLlenaStart('sala', { wolves: 2, roles: ['protector', 'hunter'] }, d);
    await lunaLlenaContinue('sala', d);
    await lunaLlenaNightAction('sala', 'u2', null, d);
    await lunaLlenaNightAction('sala', 'u2', 'u3', d);
    await lunaLlenaCloseNight('sala', d);
    await lunaLlenaVote('sala', 'u4', d);
    await lunaLlenaCloseVote('sala', d);
    await lunaLlenaHunterShot('sala', 'u5', d);
    await lunaLlenaSkipHunter('sala', d);
    await lunaLlenaWitchAction('sala', true, null, d);
    await lunaLlenaWitchAction('sala', false, 'u6', d);
    expect(d.rpc.mock.calls).toEqual([
      ['luna_llena_start', { room_id: 'sala', wolves: null, roles: null }],
      ['luna_llena_start', { room_id: 'sala', wolves: 2, roles: ['protector', 'hunter'] }],
      ['luna_llena_continue', { room_id: 'sala' }],
      ['luna_llena_night_action', { room_id: 'sala', target_id: 'u2', target2_id: null }],
      ['luna_llena_night_action', { room_id: 'sala', target_id: 'u2', target2_id: 'u3' }],
      ['luna_llena_close_night', { room_id: 'sala' }],
      ['luna_llena_vote', { room_id: 'sala', target_id: 'u4' }],
      ['luna_llena_close_vote', { room_id: 'sala' }],
      ['luna_llena_hunter_shot', { room_id: 'sala', target_id: 'u5' }],
      ['luna_llena_skip_hunter', { room_id: 'sala' }],
      ['luna_llena_witch_action', { room_id: 'sala', use_life: true, poison_target_id: null }],
      ['luna_llena_witch_action', { room_id: 'sala', use_life: false, poison_target_id: 'u6' }],
    ]);
  });

  it('traduce los códigos de error de Luna llena', async () => {
    for (const code of [
      'invalid_config',
      'already_acted',
      'not_hunter',
      'same_as_last_night',
      'not_witch',
      'potion_used',
    ] as const) {
      const d = deps({ data: null, error: { message: code } });
      expect(await lunaLlenaContinue('sala', d)).toEqual({ ok: false, error: code });
    }
  });

  it('empezar El impostor envía las temáticas solo si se ha elegido alguna', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await startGame(
      'sala',
      { impostorCount: 1, categories: ['Fútbol', 'Historia'], voteSeconds: null },
      d,
    );
    expect(d.rpc).toHaveBeenCalledWith('start_game', {
      room_id: 'sala',
      impostor_count: 1,
      categories: ['Fútbol', 'Historia'],
    });
  });

  it('empezar El impostor envía el tiempo para votar solo si lo hay', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await startGame('sala', { impostorCount: 1, categories: [], voteSeconds: 90 }, d);
    expect(d.rpc).toHaveBeenCalledWith('start_game', {
      room_id: 'sala',
      impostor_count: 1,
      vote_seconds: 90,
    });
  });

  it('elegir avatar y quitarlo llaman a set_avatar', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await setAvatar('sala', 'popcorn', d);
    await setAvatar('sala', null, d);
    expect(d.rpc.mock.calls).toEqual([
      ['set_avatar', { room_id: 'sala', avatar: 'popcorn' }],
      ['set_avatar', { room_id: 'sala', avatar: null }],
    ]);
  });

  it('las temáticas llegan validadas', async () => {
    expect(await impostorCategories(deps({ data: ['Animales', 'Fútbol'], error: null }))).toEqual({
      ok: true,
      data: ['Animales', 'Fútbol'],
    });
    expect(await impostorCategories(deps({ data: [1, 2], error: null }))).toEqual({
      ok: false,
      error: 'unknown',
    });
  });

  it('inicia sesión antes de llamar', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    await createRoom('Fran', d);
    expect(d.ensureSession).toHaveBeenCalledTimes(1);
  });

  it('devuelve la foto validada', async () => {
    const snapshot = lobbySnapshot();
    await expect(getRoomState('sala', deps({ data: snapshot, error: null }))).resolves.toEqual({
      ok: true,
      data: snapshot,
    });
  });

  it('una foto que no cumple el contrato es un error inesperado', async () => {
    await expect(getRoomState('sala', deps({ data: { room: 'x' }, error: null }))).resolves.toEqual(
      {
        ok: false,
        error: 'unknown',
      },
    );
  });

  it('traduce el código de error de la base de datos', async () => {
    await expect(
      joinRoom('KTRM', 'Fran', deps({ data: null, error: { message: 'name_taken' } })),
    ).resolves.toEqual({ ok: false, error: 'name_taken' });
  });

  it('salir de la sala no devuelve foto', async () => {
    const d = deps({ data: null, error: null });
    await expect(leaveRoom('sala', d)).resolves.toEqual({ ok: true, data: null });
    expect(d.rpc).toHaveBeenCalledWith('leave_room', { room_id: 'sala' });
  });

  it('si fetch lanza, es falta de conexión', async () => {
    const d = deps({ data: null, error: null });
    d.rpc.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(getRoomState('sala', d)).resolves.toEqual({ ok: false, error: 'offline' });
  });

  it('si no se puede iniciar sesión, lo dice', async () => {
    const d = deps({ data: null, error: null });
    d.ensureSession.mockImplementation(() => Promise.reject(new Error('not_authenticated')));
    await expect(createRoom('Fran', d)).resolves.toEqual({ ok: false, error: 'not_authenticated' });
    expect(d.rpc).not.toHaveBeenCalled();
  });

  it('si el usuario de la sesión ya no existe, crea otra sesión y reintenta una vez', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    d.rpc.mockImplementationOnce(() => Promise.resolve({ data: null, error: orphanSessionError }));
    await expect(createRoom('Fran', d)).resolves.toEqual({ ok: true, data: lobbySnapshot() });
    expect(d.renewSession).toHaveBeenCalledTimes(1);
    expect(d.rpc).toHaveBeenCalledTimes(2);
    expect(d.rpc).toHaveBeenLastCalledWith('create_room', { name: 'Fran' });
  });

  it('al unirse con una sesión huérfana también se recupera', async () => {
    const d = deps({ data: lobbySnapshot(), error: null });
    d.rpc.mockImplementationOnce(() => Promise.resolve({ data: null, error: orphanSessionError }));
    await expect(joinRoom('KTRM', 'Lucía', d)).resolves.toEqual({
      ok: true,
      data: lobbySnapshot(),
    });
    expect(d.renewSession).toHaveBeenCalledTimes(1);
  });

  it('si tras renovar la sesión sigue fallando, no reintenta más y es un error inesperado', async () => {
    const d = deps({ data: null, error: orphanSessionError });
    await expect(createRoom('Fran', d)).resolves.toEqual({ ok: false, error: 'unknown' });
    expect(d.renewSession).toHaveBeenCalledTimes(1);
    expect(d.rpc).toHaveBeenCalledTimes(2);
  });

  it('si no se puede renovar la sesión, lo dice', async () => {
    const d = deps({ data: null, error: orphanSessionError });
    d.renewSession.mockImplementation(() => Promise.reject(new Error('not_authenticated')));
    await expect(createRoom('Fran', d)).resolves.toEqual({ ok: false, error: 'not_authenticated' });
    expect(d.rpc).toHaveBeenCalledTimes(1);
  });

  it('otros errores no renuevan la sesión', async () => {
    const d = deps({ data: null, error: { message: 'name_taken' } });
    await joinRoom('KTRM', 'Fran', d);
    expect(d.renewSession).not.toHaveBeenCalled();
  });
});

describe('toActionError', () => {
  it('conserva los códigos conocidos', () => {
    expect(toActionError('room_full')).toBe('room_full');
  });

  it('un error técnico desconocido es inesperado', () => {
    expect(toActionError('JWT expired')).toBe('unknown');
  });

  it('sin red siempre es falta de conexión', () => {
    vi.stubGlobal('navigator', { onLine: false });
    expect(toActionError('JWT expired')).toBe('offline');
  });
});
