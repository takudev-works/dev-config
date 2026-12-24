declare const _default: {
    plugins: ("eslint" | "oxc" | "typescript" | "unicorn")[];
    categories: {
        correctness: "error";
    };
    options: {
        typeAware: true;
    };
    ignorePatterns: string[];
};
export default _default;
