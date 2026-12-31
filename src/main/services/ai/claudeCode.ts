import { execFile } from 'node:child_process';
import { app } from 'electron';
import { CLAUDE_CODE } from '../../constants';
import type { AiConnector } from './types';

/**
 * Lance `claude` sans passer par un terminal, et renvoie ce qu'il écrit.
 * `input` passe par l'entrée standard : un texte d'arXiv ne peut pas devenir une option.
 */
function runClaude(args: string[], timeoutMs: number, input = ''): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      CLAUDE_CODE.command,
      args,
      // Dossier neutre : Claude Code ne doit pas travailler dans un projet.
      { cwd: app.getPath('userData'), timeout: timeoutMs, windowsHide: true },
      (error, stdout) => {
        if (error?.code === 'ENOENT') {
          reject(new Error("Claude Code est introuvable. Vérifie qu'il est installé."));
        } else if (error?.killed) {
          reject(new Error('Claude Code met trop de temps à répondre.'));
        } else {
          // En cas d'échec, `claude` décrit le problème dans sa réponse JSON.
          resolve(stdout);
        }
      },
    );
    child.stdin?.on('error', () => {}); // programme déjà arrêté : signalé ci-dessus
    child.stdin?.end(input);
  });
}

function parseJson<T>(text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch (cause) {
    throw new Error('Réponse de Claude Code illisible.', { cause });
  }
}

/** Pose une question sans outils ni historique, et vérifie que la réponse est entière. */
async function askClaude(
  model: string,
  system: string,
  input: string,
  timeoutMs: number,
): Promise<string> {
  const args = [
    '--print',
    '--safe-mode', // sans CLAUDE.md, skills, hooks ni serveurs MCP
    '--no-session-persistence',
    ...['--tools', ''], // aucun outil : il ne peut que répondre
    ...['--output-format', 'json'],
    ...['--model', model],
    ...['--system-prompt', system],
  ];
  const output = await runClaude(args, timeoutMs, input);
  const { is_error, subtype, result } = parseJson<{
    is_error?: boolean;
    subtype?: string;
    result?: string;
  }>(output);

  if (is_error) throw new Error(`Claude Code a échoué : ${result || 'erreur inconnue'}`);
  // Une réponse vide ou coupée ne doit pas être enregistrée.
  const answer = result?.trim();
  if (!answer || subtype !== 'success') throw new Error('Réponse incomplète de Claude Code.');
  return answer;
}

/** Claude Code, lancé en ligne de commande : https://code.claude.com/docs/en/headless */
export const claudeCode: AiConnector = {
  async listModels() {
    const output = await runClaude(['auth', 'status', '--json'], CLAUDE_CODE.checkTimeoutMs);
    const status = parseJson<{ loggedIn?: boolean }>(output);
    if (!status.loggedIn) {
      throw new Error(
        "Claude Code n'est pas connecté. Lance « claude auth login » dans un terminal.",
      );
    }
    return [...CLAUDE_CODE.models];
  },

  translate(model, text) {
    return askClaude(model, CLAUDE_CODE.translatePrompt, text, CLAUDE_CODE.translateTimeoutMs);
  },

  complete(model, { system, prompt }) {
    return askClaude(model, system, prompt, CLAUDE_CODE.completeTimeoutMs);
  },
};
