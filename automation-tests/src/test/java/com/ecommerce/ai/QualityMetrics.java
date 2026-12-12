package com.ecommerce.ai;

import java.util.HashSet;
import java.util.Set;

/**
 * Evaluates AI-generated test cases against ground-truth expected scenarios
 * using standard Quality Engineering classification metrics.
 */
public final class QualityMetrics {

    private QualityMetrics() {
    }

    public record EvaluationReport(
        int truePositives,
        int falsePositives,
        int falseNegatives,
        double precision,
        double recall,
        double f1Score,
        double accuracy
    ) {
    }

    public static EvaluationReport evaluate(Set<String> predictedCases, Set<String> expectedCases, int totalCatalogScenarios) {
        Set<String> tpSet = new HashSet<>(predictedCases);
        tpSet.retainAll(expectedCases);

        int tp = tpSet.size();
        int fp = predictedCases.size() - tp;
        int fn = expectedCases.size() - tp;
        int tn = Math.max(0, totalCatalogScenarios - (tp + fp + fn));

        double precision = (tp + fp) == 0 ? 0.0 : (double) tp / (tp + fp);
        double recall = (tp + fn) == 0 ? 0.0 : (double) tp / (tp + fn);
        double f1 = (precision + recall) == 0 ? 0.0 : (2 * precision * recall) / (precision + recall);
        double accuracy = totalCatalogScenarios == 0 ? 0.0 : (double) (tp + tn) / totalCatalogScenarios;

        return new EvaluationReport(tp, fp, fn, precision, recall, f1, accuracy);
    }
}
