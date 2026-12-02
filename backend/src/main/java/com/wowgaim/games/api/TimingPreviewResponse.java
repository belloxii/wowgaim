package com.wowgaim.games.api;

import java.util.List;

public record TimingPreviewResponse(
    int questionCount,
    int totalDurationSeconds,
    List<Integer> questionDurationsSeconds
) {
}
