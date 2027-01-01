import { versions } from 'node:process';

const requiredMajor = 24;

function isSupported(version: string): boolean {
  const major = Number(version.split('.')[0]);
  return major === requiredMajor;
}

if (isSupported(versions.node)) {
  console.log(`Середовище готове: Node.js ${versions.node}`);
} else {
  console.error(
    `Потрібна версія Node.js ${requiredMajor}, а зараз ${versions.node}`,
  );
  process.exitCode = 1;
}
