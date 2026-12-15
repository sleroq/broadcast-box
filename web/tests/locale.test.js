import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import en from '../src/locale/en.ts';
import da from '../src/locale/da.ts';
import uk from '../src/locale/uk.ts';
import ru from '../src/locale/ru.ts';
import { browserLanguage, languagePreference } from '../src/locale/preference.ts';

test('follow the first supported browser language unless a language was explicitly saved', () => {
  assert.equal(languagePreference(null), 'system');
  assert.equal(languagePreference('invalid'), 'system');
  assert.equal(languagePreference('dk'), 'da');
  assert.equal(languagePreference('ru'), 'ru');
  assert.equal(browserLanguage(['fr-CA', 'uk-UA', 'en']), 'uk');
  assert.equal(browserLanguage(['DA-dk', 'ru']), 'da');
  assert.equal(browserLanguage(['ru-RU']), 'ru');
  assert.equal(browserLanguage(['zh-Hant']), 'en');
});

test('all languages cover the same UI with non-empty labels', () => {
  function check(reference, translated, path) {
    if (typeof reference === 'string') {
      assert.ok(typeof translated === 'string' && translated.trim(), path);
      return;
    }
    assert.deepEqual(Object.keys(translated).sort(), Object.keys(reference).sort(), path);
    for (const key of Object.keys(reference)) check(reference[key], translated[key], path + '.' + key);
  }
  for (const [code, language] of Object.entries({ en, da, uk, ru })) {
    assert.equal(language.locale, code);
    check(en, language, code);
  }
});
