/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/libs'],
  testMatch: ['**/*.spec.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: ['libs/**/*.ts', '!libs/**/*.spec.ts', '!libs/**/index.ts'],
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      { tsconfig: '<rootDir>/tsconfig.spec.json' },
    ],
  },
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/libs/domain/$1',
    '^@application/(.*)$': '<rootDir>/libs/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/libs/infrastructure/$1',
    '^@testing/(.*)$': '<rootDir>/libs/testing/$1',
  },
};
