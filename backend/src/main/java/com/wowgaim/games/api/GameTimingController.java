package com.wowgaim.games.api;

import com.wowgaim.games.domain.QuestionTimeAllocator;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/games")
public class GameTimingController {

    @PostMapping("/timing-preview")
    public TimingPreviewResponse previewTiming(@Valid @RequestBody TimingPreviewRequest request) {
        try {
            var durations = QuestionTimeAllocator.allocate(
                request.questionCount(),
                request.totalDurationSeconds()
            );
            return new TimingPreviewResponse(
                request.questionCount(),
                request.totalDurationSeconds(),
                durations
            );
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
        }
    }
}
