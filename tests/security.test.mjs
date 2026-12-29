import assert from 'node:assert/strict';
import test from 'node:test';
import { checkPost, createLimit } from '../src/lib/requestLimits.ts';
import { requestMessage } from '../src/components/forms/requestMessage.ts';

const origin = 'https://varo.example';
const post = (values = {}) => new Headers({
    host: 'varo.example', origin, 'sec-fetch-site': 'same-origin', ...values,
});

test('Solo se procesan solicitudes del mismo origen y del dominio configurado', () => {
    assert.deepEqual(checkPost(post(), origin).keys, []);
    assert.equal(checkPost(post({ origin: '' })).error, 403);
    assert.equal(checkPost(post({ origin: 'https://otra.example' })).error, 403);
    assert.equal(checkPost(post({ 'sec-fetch-site': 'cross-site' })).error, 403);
    assert.equal(checkPost(post(), 'https://otro.example').error, 403);
});

test('El límite declarado coincide con el límite de las acciones de Next', () => {
    assert.deepEqual(checkPost(post({ 'content-length': '524288' })).keys, []);
    assert.equal(checkPost(post({ 'content-length': '524289' })).error, 413);
    assert.equal(checkPost(post({ 'content-length': 'abc' })).error, 413);
});

test('La IP del visitante solo se toma del proxy configurado', () => {
    const headers = post({ 'x-real-ip': '192.0.2.1', 'x-forwarded-for': '192.0.2.2' });
    assert.deepEqual(checkPost(headers).keys, []);
    assert.deepEqual(checkPost(headers, origin, 'x-real-ip').keys, ['192.0.2.1']);
    assert.equal(checkPost(headers, origin, 'cf-connecting-ip').error, 403);
    assert.equal(checkPost(headers, origin, 'x-forwarded-for').error, 403);
});

test('Se limita por correo y teléfono y los intentos caducan', () => {
    const allow = createLimit(5, 2, 1000);
    assert.ok(allow(['A', '1'], 0));
    assert.ok(allow(['A', '1'], 1));
    assert.equal(allow(['A', '2'], 2), false);
    assert.equal(allow(['B', '1'], 3), false);
    assert.ok(allow(['B', '2'], 4));
    assert.ok(allow(['A', '1'], 1000));
});

test('El límite global se mantiene al cambiar de identificador', () => {
    const allow = createLimit(2, 1, 1000);
    assert.ok(allow(['A'], 0));
    assert.ok(allow(['B'], 1));
    assert.equal(allow(['C'], 2), false);
    assert.ok(allow(['C'], 1000));
});

test('Los valores del formulario son texto en el correo y no abren recursos externos', () => {
    const message = requestMessage({
        subject: 'Consulta', servicio: 'Pintura', nombre: "Ana D'Ávila",
        email: 'ana@example.org', telefono: '+34000000000', localidad: 'Lucena',
        descripcion: 'Habitación < 15 m² & salón\nSegunda planta',
    });
    assert.match(message.html, /Habitación &lt; 15 m² &amp; salón<br>Segunda planta/);
    assert.match(message.text, /Habitación < 15 m² & salón/);
    assert.equal(message.disableFileAccess, true);
    assert.equal(message.disableUrlAccess, true);
    assert.equal(message.replyTo, 'ana@example.org');
});
