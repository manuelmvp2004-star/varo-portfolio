// Match complete words so common names and legitimate words are unaffected.
const inappropriateWords = new Set([
    'cabron', 'cabrona', 'cabrones', 'capullo', 'capulla', 'cojon', 'cojones', 'coño',
    'gilipollas', 'gilipolla', 'hijoputa', 'hijoputas', 'hijadeputa', 'hijodeputa', 'hijosdeputa',
    'hdp', 'imbecil', 'imbeciles', 'joder', 'jodete', 'maricon', 'maricones',
    'mierda', 'mierdas', 'pendejo', 'pendeja', 'polla', 'pollas', 'puta', 'putas', 'puto', 'putos',
    'subnormal', 'subnormales', 'verga', 'fuck', 'fucking', 'shit', 'bitch', 'asshole',
]);

export const languageError = 'Revisa el texto y evita los insultos o expresiones vulgares.';

export function containsVulgarity(value: string) {
    const words = value.toLowerCase().normalize('NFKD').replace(/n\u0303/g, 'ñ').replace(/\p{M}/gu, '')
        .match(/[a-zñ]+/g) ?? [];
    return words.some(word => inappropriateWords.has(word));
}
