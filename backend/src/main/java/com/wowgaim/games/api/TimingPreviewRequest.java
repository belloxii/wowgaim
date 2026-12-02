package com.wowgaim.games.api;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record TimingPreviewRequest(
    @NotNull @Min(1) @Max(100) Integer questionCount,
    @NotNull @Min(1) Integer totalDurationSeconds
) {
}
