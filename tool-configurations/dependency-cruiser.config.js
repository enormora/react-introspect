const configFiles = [
    String.raw`^tool-configurations/dependency-cruiser\.config\.js$`,
    String.raw`^tool-configurations/eslint\.config\.js$`,
    String.raw`^tool-configurations/overkill\.config\.ts$`,
    String.raw`^packtory\.config\.js$`
];

const entryPointFiles = [ String.raw`^source/.+\.entry-point\.ts$` ];
const testFiles = [ String.raw`\.(test|type-test)\.ts$` ];
const testSupportFiles = [ '^source/test-support/' ];
const excludedFiles = [ String.raw`^(\./)?target/` ];
const ignoreFromOrphans = [ ...configFiles, ...entryPointFiles, ...testFiles ];

/**
 * @type {import('dependency-cruiser').IConfiguration}
 */
export default {
    forbidden: [
        {
            name: 'production-does-not-import-test-support',
            severity: 'error',
            from: {
                path: '^source/',
                pathNot: [ ...testFiles, ...testSupportFiles ]
            },
            to: {
                path: testSupportFiles
            }
        },
        {
            name: 'no-circular',
            severity: 'error',
            from: {},
            to: {
                circular: true
            }
        },
        {
            name: 'no-values-to-other-layers',
            severity: 'error',
            from: {
                path: '^source/values/',
                pathNot: testFiles
            },
            to: {
                path: '^source/',
                pathNot: '^source/values/'
            }
        },
        {
            name: 'no-react-elements-to-other-layers',
            severity: 'error',
            from: {
                path: '^source/react-elements/',
                pathNot: testFiles
            },
            to: {
                path: '^source/',
                pathNot: '^source/(react-elements|values)/'
            }
        },
        {
            name: 'no-public-to-other-layers',
            severity: 'error',
            from: {
                path: '^source/public/',
                pathNot: testFiles
            },
            to: {
                path: '^source/',
                pathNot: '^source/public/'
            }
        },
        {
            name: 'no-shared-layers-to-pipeline',
            severity: 'error',
            from: {
                path: '^source/(diagnostics|matching|refs)/',
                pathNot: testFiles
            },
            to: {
                path: '^source/(reconciler|render|runtime|snapshot)/'
            }
        },
        {
            name: 'no-snapshot-to-upper-layers',
            severity: 'error',
            from: {
                path: '^source/snapshot/',
                pathNot: testFiles
            },
            to: {
                path: '^source/(reconciler|render|runtime)/'
            }
        },
        {
            name: 'no-render-to-upper-layers',
            severity: 'error',
            from: {
                path: '^source/render/',
                pathNot: testFiles
            },
            to: {
                path: '^source/(reconciler|runtime|snapshot)/'
            }
        },
        {
            name: 'no-reconciler-to-runtime',
            severity: 'error',
            from: {
                path: '^source/reconciler/',
                pathNot: testFiles
            },
            to: {
                path: '^source/runtime/'
            }
        },
        {
            name: 'no-orphans',
            severity: 'error',
            from: {
                orphan: true,
                pathNot: ignoreFromOrphans
            },
            to: {}
        },
        {
            name: 'no-internal-orphans',
            severity: 'error',
            from: {
                pathNot: []
            },
            module: {
                numberOfDependentsLessThan: 1,
                pathNot: ignoreFromOrphans
            }
        },
        {
            name: 'no-internal-but-tested-orphans',
            severity: 'error',
            from: {
                pathNot: [ ...testFiles, ...testSupportFiles ]
            },
            module: {
                numberOfDependentsLessThan: 1,
                pathNot: [
                    ...ignoreFromOrphans,
                    ...testSupportFiles,
                    String.raw`.*(?<!\.(ts|js))$`,
                    '^node_modules/',
                    ...excludedFiles
                ]
            }
        },
        {
            name: 'no-deprecated-npm',
            severity: 'error',
            from: {},
            to: {
                dependencyTypes: [ 'deprecated' ]
            }
        },
        {
            name: 'no-duplicate-dep-types',
            severity: 'error',
            from: {},
            to: {
                dependencyTypes: [ 'npm' ],
                dependencyTypesNot: [ 'type-only' ],
                moreThanOneDependencyType: true
            }
        },
        {
            name: 'not-to-dev-dep',
            severity: 'error',
            from: {
                path: '^source/',
                pathNot: testFiles
            },
            to: {
                dependencyTypes: [ 'npm-dev' ],
                moreThanOneDependencyType: false,
                pathNot: [ '^node_modules/@types/', String.raw`\.d\.ts$` ]
            }
        },
        {
            name: 'no-non-package-json',
            severity: 'error',
            from: {},
            to: {
                dependencyTypes: [ 'npm-no-pkg', 'npm-unknown' ]
            }
        },
        {
            name: 'not-test-file-import',
            severity: 'error',
            from: {
                pathNot: testFiles
            },
            to: {
                path: testFiles
            }
        }
    ],
    options: {
        doNotFollow: {
            path: 'node_modules|target/',
            dependencyTypes: [ 'npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-bundled', 'npm-no-pkg' ]
        },
        exclude: {
            path: excludedFiles
        },
        moduleSystems: [ 'cjs', 'es6', 'tsd' ],
        tsPreCompilationDeps: true,
        tsConfig: {
            fileName: 'tsconfig.json'
        },
        preserveSymlinks: false,
        combinedDependencies: true,
        reporterOptions: {
            dot: {
                collapsePattern: 'node_modules/[^/]+'
            }
        }
    }
};
