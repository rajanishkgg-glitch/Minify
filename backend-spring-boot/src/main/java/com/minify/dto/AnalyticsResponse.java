package com.minify.dto;

import com.minify.model.ClickLog;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {
    private LinkResponse link;
    private long totalClicks;
    private List<Map<String, Object>> clicksByDate;
    private List<Map<String, Object>> countries;
    private List<Map<String, Object>> devices;
    private List<Map<String, Object>> browsers;
    private List<Map<String, Object>> referrers;
    private List<ClickLog> recentClicks;
}
