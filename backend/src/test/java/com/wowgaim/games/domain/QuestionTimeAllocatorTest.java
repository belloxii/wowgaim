package com.wowgaim.games.domain;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class QuestionTimeAllocatorTest {

    @Test
    void dividesDurationEvenly() {
        assertEquals(
            List.of(30, 30, 30, 30, 30, 30, 30, 30, 30, 30),
            QuestionTimeAllocator.allocate(10, 300)
        );
    }

    @Test
    void distributesRemainderToEarliestQuestions() {
        assertEquals(
            List.of(34, 33, 33),
            QuestionTimeAllocator.allocate(3, 100)
        );
    }

    @Test
    void rejectsZeroQuestions() {
        assertThrows(IllegalArgumentException.class,
            () -> QuestionTimeAllocator.allocate(0, 100));
    }

    @Test
    void rejectsMoreThanOneHundredQuestions() {
        assertThrows(IllegalArgumentException.class,
            () -> QuestionTimeAllocator.allocate(101, 500));
    }

    @Test
    void requiresAtLeastOneSecondPerQuestion() {
        assertThrows(IllegalArgumentException.class,
            () -> QuestionTimeAllocator.allocate(5, 4));
    }

    @Test
    void allocationsAlwaysSumToTotalDuration() {
        for (int questionCount = 1; questionCount <= 100; questionCount++) {
            int totalDuration = questionCount * 7 + 3;
            assertEquals(
                totalDuration,
                QuestionTimeAllocator.allocate(questionCount, totalDuration)
                    .stream().mapToInt(Integer::intValue).sum()
            );
        }
    }
}
