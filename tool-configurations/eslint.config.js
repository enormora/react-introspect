import path from 'node:path';
import { baseConfig, withCspellWords } from '@enormora/eslint-config-base';
import { nodeConfig, nodeConfigFileConfig, nodeEntryPointFileConfig } from '@enormora/eslint-config-node';
import { testSupportConfig } from '@enormora/eslint-config-test-base';
import { typescriptConfig } from '@enormora/eslint-config-typescript';

export default [
    {
        ignores: [ 'target/**/*' ]
    },
    ...baseConfig,
    {
        ...withCspellWords([ 'enormora' ]),
        files: [ 'source/render/frame/element-frames.ts', 'tool-configurations/eslint.config.js' ]
    },
    {
        ...nodeConfig,
        files: [ '**/*.{js,cjs,mjs,ts,cts,mts}' ]
    },
    {
        ...typescriptConfig,
        files: [ '**/*.ts' ]
    },
    {
        ...testSupportConfig,
        files: [ '**/*.test.ts', 'source/test-support/**/*.ts' ]
    },
    {
        files: [ 'source/**/*.type-test.ts' ],
        languageOptions: {
            parserOptions: {
                projectService: false,
                project: './source/tsconfig.type-tests.json',
                tsconfigRootDir: path.join(import.meta.dirname, '..')
            }
        }
    },
    {
        ...nodeConfigFileConfig,
        files: [ 'tool-configurations/dependency-cruiser.config.js', 'tool-configurations/eslint.config.js' ]
    },
    {
        ...nodeConfigFileConfig,
        ...typescriptConfig,
        files: [ 'tool-configurations/overkill.config.ts' ]
    },
    {
        ...nodeEntryPointFileConfig,
        files: [ 'packtory.config.js' ],
        rules: {
            ...nodeConfigFileConfig.rules,
            ...nodeEntryPointFileConfig.rules
        }
    },
    {
        ...nodeEntryPointFileConfig,
        files: [ 'source/**/*.entry-point.ts' ],
        rules: {
            ...nodeEntryPointFileConfig.rules,
            'no-barrel-files/no-barrel-files': 'off'
        }
    },
    {
        files: [ 'readme.md' ],
        rules: {
            'markdown/no-html': [
                'error',
                { allowed: [ 'code', 'details', 'summary' ] }
            ]
        }
    },
    {
        files: [ '**/*.test.ts' ],
        rules: {
            'max-lines': 'off'
        }
    }
];
