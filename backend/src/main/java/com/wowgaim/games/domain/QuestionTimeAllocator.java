package com.wowgaim.games.domain;

import java.util.ArrayList;
import java.util.List;

/**
 * Allocates a fixed game duration across an ordered list of questions.
 * Remainder seconds are assigned to the earliest questions to ensure
 * that the allocations sum exactly to the configured game duration.
 */
public final class QuestionTimeAllocator {

    private QuestionTimeAllocator() {
    }

    public static List<Integer> allocate(int questionCount, int totalDurationSeconds) {
        if (questionCount < 1 || questionCount > 100) {
            throw new IllegalArgumentException("Question count must be between 1 and 100.");
        }
        if (totalDurationSeconds < questionCount) {
            throw new IllegalArgumentException("Game duration must allow at least one second per question.");
        }

        int baseSeconds = totalDurationSeconds / questionCount;
        int remainderSeconds = totalDurationSeconds % questionCount;
        List<Integer> allocations = new ArrayList<>(questionCount);

        for (int index = 0; index < questionCount; index++) {
            allocations.add(baseSeconds + (index < remainderSeconds ? 1 : 0));
        }

        return List.copyOf(allocations);
    }
}
