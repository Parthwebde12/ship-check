const WEIGHTS = {
    license: 10,
    readme: 10,
    gitignore: 10,
    "env-example": 5,
    "committed-env": 15,
    "node-modules": 5,
    "gi-env": 10,
    "gi-nm": 5,
    "readme-run": 10,
    secrets: 15,
    history: 5,
};

export function calculateScore(results, truncated = false) {
    if (!results?.length) return null;

    let earned = 0;
    let possible = 0;

    for (const result of results) {
        const weight = WEIGHTS[result.id] ?? 0;

        // A skipped history scan shouldn't affect the score.
        if (result.id === "history" && result.detail?.startsWith("Skipped.")) {
            continue;
        }

        possible += weight;

        if (result.status === "pass") {
            earned += weight;
        } else if (result.status === "warn") {
            earned += weight * 0.5;
        }
    }

    const score = possible ? Math.round((earned / possible) * 100) : 0;

    let grade = "F";
    let label = "Needs Work";

    if (score >= 90) {
        grade = "A";
        label = "Excellent";
    } else if (score >= 75) {
        grade = "B";
        label = "Good";
    } else if (score >= 60) {
        grade = "C";
        label = "Fair";
    } else if (score >= 40) {
        grade = "D";
        label = "Poor";
    }

    return {
        score,
        grade,
        label,
        limited: truncated,
    };
}
