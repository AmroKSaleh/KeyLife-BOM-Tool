/**
 * @file sourceIsPlain.test.js
 * @description Fails if a source file holds hidden characters or runs decoded text
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

const HIDDEN = /[\u{fe00}-\u{fe0f}\u{e0100}-\u{e01ef}]{8,}/u;
const RUNS_DECODED = /\b(?:eval|Function)\s*\(\s*(?:atob|Buffer\.from)\b/;
const MAX_LINE = 2000;

const problems = (text) => [
    HIDDEN.test(text) && 'hidden characters',
    RUNS_DECODED.test(text) && 'runs decoded text',
    text.split('\n').some((line) => line.length > MAX_LINE) && `a line over ${MAX_LINE} characters`,
].filter(Boolean);

describe('source files', () => {
    it('are plain code', () => {
        const names = execFileSync('git', ['ls-files', '*.js', '*.jsx', '*.html'], { encoding: 'utf8' })
            .split('\n')
            .filter((name) => name && existsSync(name));
        expect(names).toContain('server.js');

        const bad = names
            .map((name) => [name, problems(readFileSync(name, 'utf8'))])
            .filter(([, why]) => why.length > 0);
        expect(bad).toEqual([]);
    });
});
