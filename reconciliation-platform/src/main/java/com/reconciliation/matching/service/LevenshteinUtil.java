package com.reconciliation.matching.service;

/**
 * Utility class for computing Levenshtein (edit) distance between two strings,
 * and converting it to a similarity score (0–100).
 */
public class LevenshteinUtil {

    private LevenshteinUtil() {}

    /**
     * Computes the Levenshtein distance between two strings.
     */
    public static int distance(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];

        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
                }
            }
        }
        return dp[m][n];
    }

    /**
     * Returns a similarity score from 0 to 100.
     * 100 = identical strings, 0 = completely different.
     */
    public static int similarityScore(String a, String b) {
        if (a == null || b == null) return 0;
        if (a.equals(b)) return 100;
        int maxLen = Math.max(a.length(), b.length());
        if (maxLen == 0) return 100;
        int dist = distance(a, b);
        return (int) Math.round((1.0 - (double) dist / maxLen) * 100);
    }
}
