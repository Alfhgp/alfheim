import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";
import perfectionist from "eslint-plugin-perfectionist";
import globals from "globals";
import tseslint from "typescript-eslint";

const sourceFolders = ["discord", "functions", "menus", "database", "shared", "server"];

const crossFolderRelativeImport = {
    regex: `^\\.{1,2}/(.*/)?(${sourceFolders.join("|")})/`,
    message: "Import from another src/ folder through its alias (#functions, #menus, #database...).",
};

function restrictImports(...paths) {
    return ["error", { patterns: [crossFolderRelativeImport], paths }];
}

const typescriptRules = {
    "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
    "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "inline-type-imports", disallowTypeAnnotations: false },
    ],
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/prefer-nullish-coalescing": ["error", { ignorePrimitives: { string: true } }],
    "@typescript-eslint/restrict-template-expressions": [
        "error",
        {
            allowNumber: true,
            allow: [{ from: "file", name: "IconInfo", path: "src/functions/utils/emojis.ts" }],
        },
    ],
    "@typescript-eslint/no-invalid-void-type": "off",
    "@typescript-eslint/no-unnecessary-type-parameters": "off",
    "@typescript-eslint/unbound-method": "off",
};

const namingRules = {
    "@typescript-eslint/naming-convention": [
        "error",
        { selector: "typeLike", format: ["PascalCase"] },
        { selector: "interface", format: ["PascalCase"], custom: { regex: "^I[A-Z]", match: false } },
        { selector: "typeAlias", format: ["PascalCase"], custom: { regex: "^T[A-Z]", match: false } },
        { selector: ["function", "variable"], format: ["camelCase", "PascalCase"] },
    ],
};

const importRules = {
    "no-restricted-imports": restrictImports(),
    "perfectionist/sort-imports": [
        "error",
        {
            type: "alphabetical",
            internalPattern: ["^#.+"],
            newlinesBetween: 0,
            groups: [["subpath", "tsconfig-path", "internal"], ["parent", "sibling", "index"], "external", "builtin"],
        },
    ],
    "perfectionist/sort-named-imports": ["error", { type: "alphabetical" }],
};

const projectRules = {
    "no-restricted-properties": [
        "error",
        { object: "process", property: "env", message: "Read configuration from env in #env." },
    ],
    "no-restricted-syntax": [
        "error",
        { selector: "TSEnumDeclaration", message: "Use a union of literals or an as const object." },
    ],
};

const styleRules = {
    eqeqeq: ["error", "always"],
    "no-else-return": ["error", { allowElseIf: false }],
    "object-shorthand": "error",
    "padding-line-between-statements": ["error", { blankLine: "always", prev: "block-like", next: "*" }],
    "prefer-const": "error",
};

const javascript = {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    extends: [js.configs.recommended],
    languageOptions: {
        globals: globals.node,
    },
};

const typescript = {
    files: ["src/**/*.ts"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    plugins: { perfectionist },
    languageOptions: {
        parserOptions: {
            projectService: true,
            tsconfigRootDir: import.meta.dirname,
        },
    },
    rules: {
        ...typescriptRules,
        ...namingRules,
        ...importRules,
        ...projectRules,
        ...styleRules,
    },
};

const discordFolder = {
    files: ["src/discord/**/*.ts"],
    ignores: ["src/discord/index.ts"],
    rules: {
        "@typescript-eslint/require-await": "off",
        "no-restricted-syntax": [
            "error",
            {
                selector: "ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration",
                message: "Files in discord/ export nothing: move it to functions/, menus/ or shared/.",
            },
        ],
    },
};

const menusFolder = {
    files: ["src/menus/**/*.ts"],
    rules: {
        "no-restricted-imports": restrictImports(
            {
                name: "#database",
                allowTypeImports: true,
                message: "Menus are pure: they receive data and never access the database.",
            },
            { name: "#base", message: "Menus do not register handlers." },
        ),
    },
};

const logicFolders = {
    files: ["src/functions/**/*.ts", "src/database/**/*.ts", "src/shared/**/*.ts"],
    rules: {
        "no-restricted-imports": restrictImports(
            { name: "#base", message: "Only discord/ registers handlers." },
            { name: "#menus", message: "Functions receive the renderer as a parameter instead of importing #menus." },
        ),
    },
};

const databaseFolder = {
    files: ["src/database/**/*.ts"],
    rules: {
        "@typescript-eslint/no-unsafe-class-instance-assignment": "off",
    },
};

const environmentFiles = {
    files: ["src/env.ts", "src/functions/utils/emojis.ts"],
    rules: {
        "no-restricted-properties": "off",
    },
};

export default defineConfig([
    globalIgnores(["build", "node_modules", ".devenv", ".direnv"]),
    javascript,
    typescript,
    discordFolder,
    menusFolder,
    logicFolders,
    databaseFolder,
    environmentFiles,
    prettier,
]);
