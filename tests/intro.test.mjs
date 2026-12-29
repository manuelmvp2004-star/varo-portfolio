import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import {
    buildHomeIntroBootstrapScript, HOME_INTRO_LOADING_ATTR, HOME_INTRO_PLAYED_ATTR, HOME_INTRO_STORAGE_KEY,
} from '../src/components/motion/homeIntro.shared.ts';

function firstPaint({ played = false, reduced = false, blocked = false } = {}) {
    const attributes = new Map();
    const pending = [];
    runInNewContext(buildHomeIntroBootstrapScript(), {
        document: { documentElement: {
            setAttribute: (key, value) => attributes.set(key, value),
            hasAttribute: key => attributes.has(key),
            removeAttribute: key => attributes.delete(key),
        } },
        location: { search: '' }, URLSearchParams,
        window: {
            matchMedia: () => ({ matches: !reduced }),
            sessionStorage: { getItem(key) {
                if (blocked) throw new Error('Storage disabled');
                return key === HOME_INTRO_STORAGE_KEY && played ? '1' : null;
            } },
            setTimeout: fn => pending.push(fn),
        },
    });
    return { attributes, expire: () => pending.forEach(fn => fn()) };
}

test('La primera pintura cubre la portada y libera la página si el cliente tarda demasiado', () => {
    for (const blocked of [true, false]) {
        const { attributes, expire } = firstPaint({ blocked });
        assert.ok(attributes.has(HOME_INTRO_LOADING_ATTR));
        expire();
        assert.equal(attributes.has(HOME_INTRO_LOADING_ATTR), false);
        assert.equal(attributes.get(HOME_INTRO_PLAYED_ATTR), '1');
    }
});

test('El temporizador no interrumpe una animación que ya se ha iniciado', () => {
    const { attributes, expire } = firstPaint();
    attributes.delete(HOME_INTRO_LOADING_ATTR);
    expire();
    assert.equal(attributes.get(HOME_INTRO_PLAYED_ATTR), '0');
});

test('Volver a la portada o pedir movimiento reducido evita la pantalla de carga', () => {
    for (const options of [{ played: true }, { reduced: true }]) {
        assert.equal(firstPaint(options).attributes.has(HOME_INTRO_LOADING_ATTR), false);
    }
});
