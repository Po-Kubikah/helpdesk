// Порівнює опис, створений із коду, з контрактом openapi.yaml:
// маршрути, коди відповідей і назви полів запиту
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const read = (name) =>
  readFileSync(new URL(`../openapi/${name}`, import.meta.url), 'utf8');
const contract = parse(read('openapi.yaml'));
const generated = JSON.parse(read('generated.json'));

const methods = ['get', 'post', 'patch', 'put', 'delete'];

const resolve = (doc, node) =>
  node?.$ref
    ? node.$ref
        .slice(2)
        .split('/')
        .reduce((value, key) => value[key], doc)
    : node;

function describe(doc) {
  const operations = new Map();
  for (const [path, item] of Object.entries(doc.paths)) {
    for (const method of methods.filter((name) => item[name])) {
      const operation = item[method];
      const body = operation.requestBody?.content['application/json'].schema;
      const query = [
        ...(item.parameters ?? []),
        ...(operation.parameters ?? []),
      ]
        .map((parameter) => resolve(doc, parameter))
        .filter((parameter) => parameter.in === 'query')
        .map((parameter) => parameter.name);
      operations.set(`${method.toUpperCase()} ${path}`, {
        відповіді: Object.keys(operation.responses),
        'поля тіла': Object.keys(resolve(doc, body)?.properties ?? {}),
        'параметри запиту': query,
      });
    }
  }
  return operations;
}

const expected = describe(contract);
const actual = describe(generated);
const problems = [];

for (const [name, operation] of actual) {
  const wanted = expected.get(name);
  if (!wanted) {
    problems.push(`${name}: немає в контракті`);
    continue;
  }
  for (const part of Object.keys(operation)) {
    const missing = wanted[part].filter((x) => !operation[part].includes(x));
    const extra = operation[part].filter((x) => !wanted[part].includes(x));
    if (missing.length) problems.push(`${name}: ${part}, бракує ${missing}`);
    if (extra.length) problems.push(`${name}: ${part}, зайве ${extra}`);
  }
}

const todo = [...expected.keys()].filter((name) => !actual.has(name));
if (todo.length) console.log(`Ще не написано: ${todo.join(', ')}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Код відповідає контракту, операцій: ${actual.size}`);
}
