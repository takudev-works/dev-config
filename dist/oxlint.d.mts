declare const _default: {
    plugins: ("eslint" | "unicorn" | "typescript" | "oxc")[];
    categories: {
        correctness: "error";
    };
    options: {
        typeAware: true;
    };
    ignorePatterns: string[];
};
export default _default;
