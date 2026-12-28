import path from 'node:path';
import ts from 'typescript';

function options(file: string) {
  const config = path.resolve(__dirname, '../..', file);
  const { config: json } = ts.readConfigFile(config, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(json, ts.sys, path.dirname(config))
    .options;
}

test('typecheck emits nothing and the build emits only declarations', () => {
  expect(options('tsconfig.json').noEmit).toBe(true);
  expect(options('tsconfig.build.json')).toMatchObject({
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
  });
});
