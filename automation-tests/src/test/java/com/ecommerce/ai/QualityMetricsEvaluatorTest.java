package com.ecommerce.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Verifies Precision, Recall, F1 Score, and Accuracy calculations
 * for AI-generated E-Commerce test scenarios.
 */
class QualityMetricsEvaluatorTest {

    @Test
    @DisplayName("Computes Precision, Recall, F1, and Accuracy for AI-generated test cases")
    void shouldComputeAiEvaluationMetricsAccurately() {
        Set<String> expectedScenarios = Set.of(
            "TC_SEARCH_VALID",
            "TC_CART_ADD",
            "TC_PROMO_SAVE10",
            "TC_CHECKOUT_SUCCESS"
        );

        // Simulated AI output: 3 valid matches + 1 hallucinated/redundant case, 1 missed
        Set<String> aiGeneratedScenarios = Set.of(
            "TC_SEARCH_VALID",
            "TC_CART_ADD",
            "TC_PROMO_SAVE10",
            "TC_HALLUCINATED_WISHLIST"
        );

        QualityMetrics.EvaluationReport report = QualityMetrics.evaluate(aiGeneratedScenarios, expectedScenarios, 8);

        assertEquals(3, report.truePositives());
        assertEquals(1, report.falsePositives());
        assertEquals(1, report.falseNegatives());
        assertEquals(0.75, report.precision(), 0.001);
        assertEquals(0.75, report.recall(), 0.001);
        assertEquals(0.75, report.f1Score(), 0.001);
        assertEquals(0.75, report.accuracy(), 0.001);
        assertTrue(report.f1Score() >= 0.70);
    }
}
