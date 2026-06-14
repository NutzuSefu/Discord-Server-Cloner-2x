import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: 'tsconfig.json',
    }],
  },
  moduleNameMapper: {
    '^node-fetch$': '<rootDir>/src/__tests__/__mocks__/node-fetch.ts',
    '^boxen$': '<rootDir>/src/__tests__/__mocks__/boxen.ts',
    '^chalk$': '<rootDir>/src/__tests__/__mocks__/chalk.ts',
    '^gradient-string$': '<rootDir>/src/__tests__/__mocks__/gradient-string.ts',
  },
};

export default config;
