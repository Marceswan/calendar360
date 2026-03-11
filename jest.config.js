const { jestConfig } = require("@salesforce/sfdx-lwc-jest/config");

module.exports = {
  ...jestConfig,
  modulePathIgnorePatterns: ["<rootDir>/.localdevserver"],
  moduleNameMapper: {
    ...jestConfig.moduleNameMapper,
    "^@salesforce/label/c\\.(.+)$":
      "<rootDir>/force-app/test/jest-mocks/labels/$1"
  }
};
